import { NextResponse } from "next/server";

import { appEnv } from "@/lib/env";
import { absoluteUrl } from "@/lib/utils";

function resolveSecurityContact() {
  if (appEnv.securityContactEmail) {
    return appEnv.securityContactEmail;
  }

  const hostname = new URL(appEnv.siteUrl).hostname.replace(/^www\./, "");
  return `security@${hostname}`;
}

export function GET() {
  const expires = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString();
  const body = [
    `Contact: mailto:${resolveSecurityContact()}`,
    `Canonical: ${absoluteUrl("/.well-known/security.txt")}`,
    `Policy: ${absoluteUrl("/")}`,
    `Hiring: ${absoluteUrl("/")}`,
    "Preferred-Languages: en",
    `Expires: ${expires}`,
  ].join("\n");

  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}