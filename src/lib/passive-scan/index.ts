import { appEnv } from "@/lib/env";
import {
  assertSafeScanTarget,
  normalizeWebsiteUrl,
} from "@/lib/passive-scan/network-safety";
import { severityWeight, riskLevelFromScore } from "@/lib/utils";
import type {
  ScanFinding,
  ScanRecommendation,
  ScanReport,
  SecurityCategory,
  Severity,
} from "@/types/security";

const MAX_REDIRECTS = 5;
const MAX_PRIMARY_BODY_BYTES = 512 * 1024;
const MAX_AUXILIARY_BODY_BYTES = 96 * 1024;
const TEXT_RESPONSE_PATTERN =
  /^(text\/|application\/(?:json|xml|xhtml\+xml|javascript)|image\/svg\+xml)/i;

const REQUEST_HEADERS = {
  "user-agent": `Securejung Passive Review/1.0 (+${new URL(appEnv.siteUrl).origin})`,
  accept:
    "text/html,application/xhtml+xml,application/xml;q=0.9,text/plain;q=0.8,*/*;q=0.7",
};

const SENSITIVE_PATH_PATTERN =
  /(admin|backup|private|internal|debug|staging|console|server-status|phpinfo|\.git)/i;

function isTextResponse(response: Response) {
  const contentType = response.headers.get("content-type");
  return !contentType || TEXT_RESPONSE_PATTERN.test(contentType);
}

async function readLimitedText(response: Response, maxBytes: number) {
  if (!isTextResponse(response) || !response.body) {
    return "";
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let receivedBytes = 0;
  let text = "";

  while (receivedBytes < maxBytes) {
    const { done, value } = await reader.read();

    if (done) {
      break;
    }

    if (!value) {
      continue;
    }

    const remainingBytes = maxBytes - receivedBytes;
    const chunk =
      value.byteLength > remainingBytes ? value.subarray(0, remainingBytes) : value;

    text += decoder.decode(chunk, { stream: true });
    receivedBytes += chunk.byteLength;

    if (chunk.byteLength !== value.byteLength) {
      break;
    }
  }

  text += decoder.decode();

  try {
    await reader.cancel();
  } catch {
    // The stream may already be closed.
  }

  return text;
}

async function fetchPassiveText(
  initialUrl: URL,
  timeoutMs: number,
  maxBytes: number,
) {
  let currentUrl = new URL(initialUrl.toString());
  let redirectCount = 0;

  while (true) {
    await assertSafeScanTarget(currentUrl);

    const response = await fetch(currentUrl, {
      headers: REQUEST_HEADERS,
      redirect: "manual",
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });

    const location = response.headers.get("location");

    if (location && response.status >= 300 && response.status < 400) {
      if (redirectCount >= MAX_REDIRECTS) {
        throw new Error("Securejung stopped after too many redirects.");
      }

      currentUrl = new URL(location, currentUrl);
      redirectCount += 1;
      continue;
    }

    return {
      response,
      text: await readLimitedText(response, maxBytes),
      finalUrl: currentUrl,
      redirectCount,
    };
  }
}

function shouldTryHttpFallback(error: unknown) {
  return error instanceof TypeError;
}

async function fetchPrimary(url: URL) {
  const started = Date.now();

  try {
    const result = await fetchPassiveText(url, 12_000, MAX_PRIMARY_BODY_BYTES);

    return {
      response: result.response,
      text: result.text,
      finalUrl: result.finalUrl,
      durationMs: Date.now() - started,
      redirectCount: result.redirectCount,
      triedFallback: false,
    };
  } catch (error) {
    if (url.protocol === "https:" && shouldTryHttpFallback(error)) {
      const fallbackUrl = new URL(url.toString());
      fallbackUrl.protocol = "http:";
      const result = await fetchPassiveText(
        fallbackUrl,
        12_000,
        MAX_PRIMARY_BODY_BYTES,
      );

      return {
        response: result.response,
        text: result.text,
        finalUrl: result.finalUrl,
        durationMs: Date.now() - started,
        redirectCount: result.redirectCount,
        triedFallback: true,
      };
    }

    throw error;
  }
}

async function fetchOptionalText(url: URL) {
  try {
    const result = await fetchPassiveText(
      url,
      6_000,
      MAX_AUXILIARY_BODY_BYTES,
    );

    if (!result.response.ok) {
      return null;
    }

    return result.text;
  } catch {
    return null;
  }
}

function createFinding(
  scanId: string,
  category: SecurityCategory,
  severity: Severity,
  title: string,
  description: string,
  fix: string,
  evidence: ScanFinding["evidence"],
  createdAt: string,
): ScanFinding {
  return {
    id: crypto.randomUUID(),
    scanId,
    category,
    severity,
    title,
    description,
    fix,
    evidence,
    createdAt,
  };
}

function extractHtmlMatches(html: string, pattern: RegExp) {
  return Array.from(html.matchAll(pattern), (match) => match[0]).slice(0, 6);
}

function analyzeTransport(
  scanId: string,
  originalUrl: URL,
  finalUrl: URL,
  headers: Headers,
  triedFallback: boolean,
  createdAt: string,
): ScanFinding[] {
  const findings: ScanFinding[] = [];
  const hsts = headers.get("strict-transport-security");

  if (finalUrl.protocol !== "https:") {
    findings.push(
      createFinding(
        scanId,
        "https_tls",
        "critical",
        "HTTPS is not enforced",
        "The site resolved over HTTP, so transport between the browser and origin can be intercepted or modified in transit.",
        "Serve the site over HTTPS only and redirect all HTTP traffic to the secure origin.",
        {
          whyItMatters:
            "Without HTTPS, users and sessions are exposed to interception, downgrade, and content manipulation risks.",
          exampleSnippet: "return 301 https://$host$request_uri;",
          source: triedFallback ? "https-fallback" : "final-url",
        },
        createdAt,
      ),
    );
  }

  if (originalUrl.protocol === "http:" && finalUrl.protocol === "https:") {
    if (!hsts) {
      findings.push(
        createFinding(
          scanId,
          "https_tls",
          "medium",
          "Strict-Transport-Security is missing",
          "The site upgrades visitors to HTTPS, but it does not advertise HSTS for future requests.",
          "Add an HSTS header once HTTPS is fully enforced across the site and subdomains.",
          {
            whyItMatters:
              "HSTS helps browsers avoid insecure downgrade attempts after the first trusted visit.",
            exampleSnippet:
              "Strict-Transport-Security: max-age=31536000; includeSubDomains; preload",
            source: "response-header",
          },
          createdAt,
        ),
      );
    }
  } else if (finalUrl.protocol === "https:" && !hsts) {
    findings.push(
      createFinding(
        scanId,
        "https_tls",
        "medium",
        "Strict-Transport-Security is missing",
        "HTTPS is available, but the final response does not publish an HSTS policy.",
        "Add an HSTS header after confirming all routes and subdomains are HTTPS-safe.",
        {
          whyItMatters:
            "HSTS tells supporting browsers to prefer HTTPS automatically and reduces downgrade exposure.",
          exampleSnippet:
            "Strict-Transport-Security: max-age=31536000; includeSubDomains; preload",
          source: "response-header",
        },
        createdAt,
      ),
    );
  }

  return findings;
}

function analyzeSecurityHeaders(
  scanId: string,
  headers: Headers,
  createdAt: string,
): ScanFinding[] {
  const checks: Array<{
    name: string;
    severity: Severity;
    title: string;
    description: string;
    fix: string;
    example: string;
  }> = [
    {
      name: "content-security-policy",
      severity: "high",
      title: "Content-Security-Policy is missing",
      description:
        "The site does not publish a Content-Security-Policy, so the browser has fewer controls for scripts, frames, and asset origins.",
      fix: "Deploy a baseline CSP and tighten it as you validate allowed sources.",
      example:
        "Content-Security-Policy: default-src 'self'; img-src 'self' https: data:; object-src 'none'; frame-ancestors 'none'; upgrade-insecure-requests",
    },
    {
      name: "x-frame-options",
      severity: "medium",
      title: "X-Frame-Options is missing",
      description:
        "The response does not declare whether the page may be framed by other sites.",
      fix: "Set X-Frame-Options or frame-ancestors in CSP to prevent clickjacking where appropriate.",
      example: "X-Frame-Options: DENY",
    },
    {
      name: "x-content-type-options",
      severity: "medium",
      title: "X-Content-Type-Options is missing",
      description:
        "Browsers are not being instructed to avoid MIME type sniffing for the response.",
      fix: "Set X-Content-Type-Options to `nosniff` for HTML and other served assets.",
      example: "X-Content-Type-Options: nosniff",
    },
    {
      name: "referrer-policy",
      severity: "low",
      title: "Referrer-Policy is missing",
      description:
        "The site does not define how much URL information is shared with third-party destinations.",
      fix: "Adopt a referrer policy such as `strict-origin-when-cross-origin` or stricter.",
      example: "Referrer-Policy: strict-origin-when-cross-origin",
    },
    {
      name: "permissions-policy",
      severity: "low",
      title: "Permissions-Policy is missing",
      description:
        "The browser is not given an explicit policy for powerful features such as camera, microphone, or geolocation.",
      fix: "Disable unused browser features with a narrow Permissions-Policy.",
      example: "Permissions-Policy: camera=(), microphone=(), geolocation=()",
    },
  ];

  return checks
    .filter((check) => !headers.get(check.name))
    .map((check) =>
      createFinding(
        scanId,
        "security_headers",
        check.severity,
        check.title,
        check.description,
        check.fix,
        {
          whyItMatters:
            "Browser security headers create low-friction guardrails against script injection, UI redress, type confusion, and overexposed browser capabilities.",
          exampleSnippet: check.example,
          source: "response-header",
        },
        createdAt,
      ),
    );
}

function analyzeCookies(
  scanId: string,
  headers: Headers,
  createdAt: string,
): ScanFinding[] {
  const getSetCookie = (headers as Headers & { getSetCookie?: () => string[] })
    .getSetCookie;
  const fallbackCookie = headers.get("set-cookie");
  const cookies = getSetCookie?.call(headers) || (fallbackCookie ? [fallbackCookie] : []);

  if (!cookies.length) {
    return [];
  }

  const findings: ScanFinding[] = [];
  const flagged = cookies.slice(0, 4);

  flagged.forEach((cookie) => {
    const [namePart] = cookie.split(";");
    const name = namePart.split("=")[0]?.trim() || "cookie";
    const lower = cookie.toLowerCase();
    const sessionLike = /(session|token|auth|sid|jwt)/i.test(name);

    if (sessionLike && !lower.includes("secure")) {
      findings.push(
        createFinding(
          scanId,
          "cookies_sessions",
          "high",
          `${name} cookie is missing Secure`,
          "A session-oriented cookie appears to be set without the Secure flag.",
          "Set the Secure flag on authentication and session cookies so they are only sent over HTTPS.",
          {
            whyItMatters:
              "Sensitive cookies should not travel over insecure transport or mixed protocol paths.",
            source: "set-cookie",
            details: [cookie.replace(/=.*/, "=<redacted>;")],
          },
          createdAt,
        ),
      );
    }

    if (sessionLike && !lower.includes("httponly")) {
      findings.push(
        createFinding(
          scanId,
          "cookies_sessions",
          "medium",
          `${name} cookie is missing HttpOnly`,
          "A session-oriented cookie appears to be readable by client-side JavaScript.",
          "Mark session and auth cookies as HttpOnly unless there is a documented browser-side requirement.",
          {
            whyItMatters:
              "HttpOnly lowers the chance that injected scripts can read and exfiltrate sensitive cookies.",
            source: "set-cookie",
            details: [cookie.replace(/=.*/, "=<redacted>;")],
          },
          createdAt,
        ),
      );
    }

    if (!lower.includes("samesite")) {
      findings.push(
        createFinding(
          scanId,
          "cookies_sessions",
          sessionLike ? "medium" : "low",
          `${name} cookie is missing SameSite`,
          "A visible cookie does not declare a SameSite attribute.",
          "Set SameSite=Lax or SameSite=Strict by default unless cross-site behavior is explicitly required.",
          {
            whyItMatters:
              "SameSite reduces cross-site request forgery exposure and makes cookie behavior more predictable.",
            source: "set-cookie",
            details: [cookie.replace(/=.*/, "=<redacted>;")],
          },
          createdAt,
        ),
      );
    }
  });

  return findings;
}

function analyzeMixedContent(
  scanId: string,
  finalUrl: URL,
  html: string,
  createdAt: string,
): ScanFinding[] {
  if (finalUrl.protocol !== "https:") {
    return [];
  }

  const mixedAssets = extractHtmlMatches(
    html,
    /(?:src|href|action)=["']http:\/\/[^"']+/gi,
  );

  if (!mixedAssets.length) {
    return [];
  }

  return [
    createFinding(
      scanId,
      "mixed_content",
      "high",
      "HTTPS page references insecure assets",
      "The page includes one or more `http://` asset or navigation references while being served over HTTPS.",
      "Serve every script, stylesheet, image, iframe, and linked asset over HTTPS or from your own secure origin.",
      {
        whyItMatters:
          "Mixed content weakens transport guarantees and can lead to blocked resources or integrity problems.",
        source: "page-html",
        details: mixedAssets,
      },
      createdAt,
    ),
  ];
}

function analyzeExposure(
  scanId: string,
  html: string,
  headers: Headers,
  createdAt: string,
): ScanFinding[] {
  const findings: ScanFinding[] = [];
  const envHints = extractHtmlMatches(html, /\bNEXT_PUBLIC_[A-Z0-9_]+\b/g);
  const sourceMapHints = extractHtmlMatches(html, /sourceMappingURL=/g);
  const configHints = extractHtmlMatches(
    html,
    /firebaseConfig|apiKey|client_secret|access_token/gi,
  );
  const poweredBy = headers.get("x-powered-by");

  if (envHints.length || configHints.length) {
    findings.push(
      createFinding(
        scanId,
        "public_exposure",
        envHints.length ? "medium" : "low",
        "Public page exposes deployment-style config references",
        "Visible markup contains configuration markers that deserve a quick review to confirm they are intentionally public.",
        "Audit client-side configuration blocks and keep only values that are meant to be exposed in the browser.",
        {
          whyItMatters:
            "Not every front-end config value is sensitive, but these markers often surface unnecessary internal detail or accidental leakage.",
          source: "page-html",
          details: [...envHints, ...configHints].slice(0, 6),
        },
        createdAt,
      ),
    );
  }

  if (sourceMapHints.length) {
    findings.push(
      createFinding(
        scanId,
        "public_exposure",
        "low",
        "Public source map reference detected",
        "The page references a source map comment, which may expose more application structure than intended if sourcemaps are publicly reachable.",
        "Confirm whether production sourcemaps should remain public or move them behind your observability pipeline.",
        {
          whyItMatters:
            "Public sourcemaps can make client-side logic and internal naming easier to inspect than necessary.",
          source: "page-html",
          details: sourceMapHints,
        },
        createdAt,
      ),
    );
  }

  if (poweredBy) {
    findings.push(
      createFinding(
        scanId,
        "public_exposure",
        "low",
        "Technology disclosure header is present",
        "The response includes an `X-Powered-By` header that advertises part of the application stack.",
        "Remove optional technology disclosure headers from production responses unless they are operationally required.",
        {
          whyItMatters:
            "Stack disclosure is usually low risk, but it can make reconnaissance easier and adds noise to public responses.",
          source: "response-header",
          details: [poweredBy],
        },
        createdAt,
      ),
    );
  }

  return findings;
}

function analyzeTechnicalHygiene(
  scanId: string,
  html: string,
  securityTxt: string | null,
  createdAt: string,
): ScanFinding[] {
  const findings: ScanFinding[] = [];

  if (!/<html[^>]+lang=/i.test(html)) {
    findings.push(
      createFinding(
        scanId,
        "technical_hygiene",
        "low",
        "HTML lang attribute is missing",
        "The document root does not declare a language attribute.",
        "Set the primary document language with an explicit `lang` attribute on the root HTML tag.",
        {
          whyItMatters:
            "Language metadata improves accessibility tooling and keeps technical hygiene more predictable.",
          source: "page-html",
          exampleSnippet: '<html lang="en">',
        },
        createdAt,
      ),
    );
  }

  if (!/<meta[^>]+name=["']description["']/i.test(html)) {
    findings.push(
      createFinding(
        scanId,
        "technical_hygiene",
        "low",
        "Meta description is missing",
        "The page lacks a meta description, which is a useful trust and hygiene signal for user-facing sites.",
        "Add a concise meta description aligned with the site's purpose and ownership.",
        {
          whyItMatters:
            "Basic metadata improves preview quality and reduces ambiguity about what the page represents.",
          source: "page-html",
          exampleSnippet:
            '<meta name="description" content="Secure analytics workspace for modern teams." />',
        },
        createdAt,
      ),
    );
  }

  if (!securityTxt) {
    findings.push(
      createFinding(
        scanId,
        "technical_hygiene",
        "low",
        "No security.txt policy discovered",
        "Securejung could not find a public `/.well-known/security.txt` disclosure file.",
        "Publish a short security.txt file with a monitored contact method and policy reference.",
        {
          whyItMatters:
            "A disclosure contact improves response quality when researchers or customers notice a real issue.",
          source: "security.txt",
        },
        createdAt,
      ),
    );
  }

  return findings;
}

function analyzeSensitiveDiscovery(
  scanId: string,
  html: string,
  robotsTxt: string | null,
  createdAt: string,
): ScanFinding[] {
  const findings: ScanFinding[] = [];
  const robotLines = (robotsTxt || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => /^disallow:/i.test(line))
    .map((line) => line.replace(/^disallow:/i, "").trim())
    .filter((line) => SENSITIVE_PATH_PATTERN.test(line));
  const pagePaths = extractHtmlMatches(html, /(?:href|src|action)=["'][^"']+/gi)
    .map((match) => match.replace(/^(?:href|src|action)=["']/, ""))
    .filter((value) => SENSITIVE_PATH_PATTERN.test(value));

  if (robotLines.length || pagePaths.length) {
    findings.push(
      createFinding(
        scanId,
        "sensitive_discovery",
        robotLines.length ? "medium" : "low",
        "Sensitive-looking paths are publicly discoverable",
        "Public content references paths that look administrative, backup-oriented, or operationally sensitive.",
        "Review whether these paths should be visible, renamed, or isolated behind stronger access and disclosure controls.",
        {
          whyItMatters:
            "Publicly discoverable operational paths do not guarantee compromise, but they do increase attacker context and reconnaissance value.",
          source: robotLines.length ? "robots.txt" : "page-html",
          details: [...robotLines, ...pagePaths].slice(0, 6),
        },
        createdAt,
      ),
    );
  }

  return findings;
}

function createRecommendation(
  scanId: string,
  priority: number,
  title: string,
  recommendation: string,
  createdAt: string,
  codeExample?: string,
): ScanRecommendation {
  return {
    id: crypto.randomUUID(),
    scanId,
    priority,
    title,
    recommendation,
    codeExample,
    createdAt,
  };
}

function buildRecommendations(
  scanId: string,
  findings: ScanFinding[],
  createdAt: string,
): ScanRecommendation[] {
  if (!findings.length) {
    return [
      createRecommendation(
        scanId,
        1,
        "Keep passive monitoring in place",
        "No material issues were detected in this passive review. Preserve the current baseline, monitor regressions, and repeat scans after meaningful deploys.",
        createdAt,
      ),
    ];
  }

  const orderedFindings = findings
    .slice()
    .sort((a, b) => severityWeight(b.severity) - severityWeight(a.severity));

  const seen = new Set<string>();

  return orderedFindings
    .filter((finding) => {
      const key = `${finding.category}:${finding.title}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 5)
    .map((finding, index) =>
      createRecommendation(
        scanId,
        index + 1,
        finding.title,
        `${finding.fix} Prioritize this because it is classified as ${finding.severity} risk based on the passive evidence collected.`,
        createdAt,
        finding.evidence.exampleSnippet,
      ),
    );
}

function buildAiSummary(url: string, findings: ScanFinding[], score: number) {
  if (!findings.length) {
    return `${url} presents a strong passive security baseline in this review. Continue monitoring for regressions after deploys, infrastructure changes, and major front-end updates.`;
  }

  const topFindings = findings
    .slice()
    .sort((a, b) => severityWeight(b.severity) - severityWeight(a.severity))
    .slice(0, 3)
    .map((finding) => finding.title.toLowerCase());

  return `${url} scored ${score}/100 in this passive review. The most important work now is ${topFindings.join(", ")}, followed by the lower-priority hygiene fixes listed in the report.`;
}

export async function runPassiveScan(input: string): Promise<ScanReport> {
  const originalUrl = normalizeWebsiteUrl(input);
  const createdAt = new Date().toISOString();
  const scanId = crypto.randomUUID();
  const primary = await fetchPrimary(originalUrl);
  const finalUrl = primary.finalUrl;
  const origin = finalUrl.origin;

  const [robotsTxt, securityTxt] = await Promise.all([
    fetchOptionalText(new URL("/robots.txt", origin)),
    fetchOptionalText(new URL("/.well-known/security.txt", origin)),
  ]);

  const findings = [
    ...analyzeTransport(
      scanId,
      originalUrl,
      finalUrl,
      primary.response.headers,
      primary.triedFallback,
      createdAt,
    ),
    ...analyzeSecurityHeaders(scanId, primary.response.headers, createdAt),
    ...analyzeMixedContent(scanId, finalUrl, primary.text, createdAt),
    ...analyzeCookies(scanId, primary.response.headers, createdAt),
    ...analyzeExposure(scanId, primary.text, primary.response.headers, createdAt),
    ...analyzeTechnicalHygiene(scanId, primary.text, securityTxt, createdAt),
    ...analyzeSensitiveDiscovery(scanId, primary.text, robotsTxt, createdAt),
  ];

  const dedupedFindings = findings.filter(
    (finding, index, array) =>
      array.findIndex(
        (candidate) =>
          candidate.title === finding.title && candidate.scanId === finding.scanId,
      ) === index,
  );
  const score = Math.max(
    12,
    100 -
      dedupedFindings.reduce(
        (sum, finding) => sum + severityWeight(finding.severity),
        0,
      ),
  );
  const recommendations = buildRecommendations(scanId, dedupedFindings, createdAt);
  const severityCounts = dedupedFindings.reduce(
    (acc, finding) => {
      acc[finding.severity] += 1;
      return acc;
    },
    { critical: 0, high: 0, medium: 0, low: 0 },
  );
  const highestSeverity =
    severityCounts.critical > 0
      ? "critical"
      : severityCounts.high > 0
        ? "high"
        : severityCounts.medium > 0
          ? "medium"
          : severityCounts.low > 0
            ? "low"
            : null;
  const redirectSummary =
    primary.redirectCount > 0
      ? ` across ${primary.redirectCount + 1} request hop${
          primary.redirectCount === 1 ? "" : "s"
        }`
      : "";

  return {
    id: scanId,
    websiteUrl: finalUrl.toString(),
    score,
    status: "completed",
    scannedAt: createdAt,
    responseTimeMs: primary.durationMs,
    notes: `Passive review collected from ${origin}${redirectSummary}.`,
    reportPath: null,
    severityCounts,
    highestSeverity,
    findings: dedupedFindings,
    recommendations,
    riskLevel: riskLevelFromScore(score),
    aiSummary: buildAiSummary(finalUrl.hostname, dedupedFindings, score),
    passiveNotice:
      "Passive-only review based on public responses, visible HTML, metadata, and browser-facing signals. No intrusive or destructive actions were performed.",
  };
}