import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

const ALLOWED_PROTOCOLS = new Set(["http:", "https:"]);
const ALLOWED_PORTS = new Set(["", "80", "443"]);
const BLOCKED_HOSTNAMES = new Set(["localhost", "127.0.0.1", "::1"]);
const BLOCKED_SUFFIXES = [
  ".internal",
  ".lan",
  ".local",
  ".localhost",
  ".localdomain",
  ".home.arpa",
];

const RESERVED_IPV4_RANGES = [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
] as const;

const RESERVED_IPV6_RANGES = [
  ["::", 128],
  ["::1", 128],
  ["100::", 64],
  ["2001:db8::", 32],
  ["fc00::", 7],
  ["fe80::", 10],
  ["ff00::", 8],
] as const;

function ensureAllowedUrlShape(url: URL) {
  if (!ALLOWED_PROTOCOLS.has(url.protocol)) {
    throw new Error("Only http and https websites can be reviewed.");
  }

  if (url.username || url.password) {
    throw new Error("URLs with embedded credentials are not allowed.");
  }

  if (!url.hostname) {
    throw new Error("Enter a valid website URL.");
  }

  if (url.port && !ALLOWED_PORTS.has(url.port)) {
    throw new Error("Only standard web ports 80 and 443 are supported.");
  }

  const hostname = url.hostname.toLowerCase();

  if (
    BLOCKED_HOSTNAMES.has(hostname) ||
    BLOCKED_SUFFIXES.some((suffix) => hostname.endsWith(suffix))
  ) {
    throw new Error("Private or local network targets are not allowed.");
  }
}

function parseIpv4ToNumber(address: string) {
  const octets = address.split(".");

  if (octets.length !== 4) {
    return null;
  }

  let value = 0;

  for (const octet of octets) {
    if (!/^\d{1,3}$/.test(octet)) {
      return null;
    }

    const parsed = Number(octet);

    if (!Number.isInteger(parsed) || parsed < 0 || parsed > 255) {
      return null;
    }

    value = (value << 8) + parsed;
  }

  return value >>> 0;
}

function ipv4ToHexSegments(address: string) {
  const value = parseIpv4ToNumber(address);

  if (value === null) {
    return null;
  }

  return [((value >>> 16) & 0xffff).toString(16), (value & 0xffff).toString(16)];
}

function parseIpv6Segments(address: string) {
  let normalized = address.toLowerCase();
  const zoneSeparator = normalized.indexOf("%");

  if (zoneSeparator !== -1) {
    normalized = normalized.slice(0, zoneSeparator);
  }

  if (!normalized.includes(":")) {
    return null;
  }

  if (normalized.includes(".")) {
    const lastColon = normalized.lastIndexOf(":");
    const ipv4Tail = normalized.slice(lastColon + 1);
    const embeddedSegments = ipv4ToHexSegments(ipv4Tail);

    if (!embeddedSegments) {
      return null;
    }

    normalized = `${normalized.slice(0, lastColon)}:${embeddedSegments[0]}:${embeddedSegments[1]}`;
  }

  const doubleColonCount = normalized.split("::").length - 1;

  if (doubleColonCount > 1) {
    return null;
  }

  const [headPart, tailPart = ""] = normalized.split("::");
  const head = headPart ? headPart.split(":").filter(Boolean) : [];
  const tail = tailPart ? tailPart.split(":").filter(Boolean) : [];
  const validSegment = (segment: string) => /^[0-9a-f]{1,4}$/.test(segment);

  if (head.some((segment) => !validSegment(segment))) {
    return null;
  }

  if (tail.some((segment) => !validSegment(segment))) {
    return null;
  }

  const missingSegments = 8 - (head.length + tail.length);

  if (doubleColonCount === 0 && missingSegments !== 0) {
    return null;
  }

  if (doubleColonCount === 1 && missingSegments < 0) {
    return null;
  }

  const fullSegments =
    doubleColonCount === 1
      ? [...head, ...Array(missingSegments).fill("0"), ...tail]
      : [...head];

  if (fullSegments.length !== 8) {
    return null;
  }

  return fullSegments.map((segment) => parseInt(segment, 16));
}

function isIpv4InRange(address: string, network: string, prefix: number) {
  const value = parseIpv4ToNumber(address);
  const base = parseIpv4ToNumber(network);

  if (value === null || base === null) {
    return false;
  }

  const shift = 32 - prefix;
  return (value >>> shift) === (base >>> shift);
}

function isIpv6InRange(address: string, network: string, prefix: number) {
  const value = parseIpv6Segments(address);
  const base = parseIpv6Segments(network);

  if (value === null || base === null) {
    return false;
  }

  let remainingBits = prefix;

  for (let index = 0; index < value.length; index += 1) {
    if (remainingBits <= 0) {
      return true;
    }

    if (remainingBits >= 16) {
      if (value[index] !== base[index]) {
        return false;
      }

      remainingBits -= 16;
      continue;
    }

    const mask = (0xffff << (16 - remainingBits)) & 0xffff;
    return (value[index] & mask) === (base[index] & mask);
  }

  return true;
}

function isPublicIpAddress(address: string) {
  const family = isIP(address);

  if (family === 4) {
    return !RESERVED_IPV4_RANGES.some(([network, prefix]) =>
      isIpv4InRange(address, network, prefix),
    );
  }

  if (family === 6) {
    const normalized = address.toLowerCase();

    if (normalized.startsWith("::ffff:")) {
      const embeddedIpv4 = normalized.slice(7);

      if (isIP(embeddedIpv4) === 4) {
        return isPublicIpAddress(embeddedIpv4);
      }
    }

    return !RESERVED_IPV6_RANGES.some(([network, prefix]) =>
      isIpv6InRange(address, network, prefix),
    );
  }

  return false;
}

export function normalizeWebsiteUrl(input: string) {
  const raw = input.trim();
  const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  const url = new URL(candidate);

  ensureAllowedUrlShape(url);

  return url;
}

export async function assertSafeScanTarget(url: URL) {
  ensureAllowedUrlShape(url);

  const hostname = url.hostname.toLowerCase();
  const directIpFamily = isIP(hostname);

  if (directIpFamily) {
    if (!isPublicIpAddress(hostname)) {
      throw new Error(
        "Private, loopback, and reserved network targets are not allowed.",
      );
    }

    return;
  }

  let addresses: Array<{ address: string; family: number }>;

  try {
    addresses = await lookup(hostname, { all: true, verbatim: true });
  } catch {
    throw new Error("Securejung could not resolve the requested host.");
  }

  if (!addresses.length) {
    throw new Error("Securejung could not resolve the requested host.");
  }

  const hasNonPublicResolution = addresses.some(
    (address) => !isPublicIpAddress(address.address),
  );

  if (hasNonPublicResolution) {
    throw new Error(
      "Targets that resolve to private or reserved network space are not allowed.",
    );
  }
}
