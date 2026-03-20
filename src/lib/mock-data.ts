import { subDays } from "date-fns";

import { riskLevelFromScore } from "@/lib/utils";
import type {
  DashboardData,
  ScanFinding,
  ScanRecommendation,
  ScanReport,
  ScanSummary,
  Severity,
  ViewerProfile,
} from "@/types/security";

const now = new Date();

export const demoProfile: ViewerProfile = {
  id: "profile-demo",
  userId: "demo-user",
  fullName: "Demo Analyst",
  avatarUrl: null,
  plan: "Starter",
  createdAt: subDays(now, 60).toISOString(),
  workspaceLabel: "Personal Workspace",
};

function severityCounts(findings: ScanFinding[]): Record<Severity, number> {
  return findings.reduce(
    (acc, finding) => {
      acc[finding.severity] += 1;
      return acc;
    },
    { critical: 0, high: 0, medium: 0, low: 0 } satisfies Record<Severity, number>,
  );
}

function highestSeverity(findings: ScanFinding[]) {
  if (findings.some((finding) => finding.severity === "critical")) return "critical" as const;
  if (findings.some((finding) => finding.severity === "high")) return "high" as const;
  if (findings.some((finding) => finding.severity === "medium")) return "medium" as const;
  if (findings.some((finding) => finding.severity === "low")) return "low" as const;
  return null;
}

const findings1: ScanFinding[] = [
  {
    id: "finding-1",
    scanId: "scan-1",
    category: "security_headers",
    severity: "high",
    title: "Content-Security-Policy is missing",
    description:
      "The homepage does not advertise a Content-Security-Policy header, so the browser has less protection against injected scripts and unexpected asset sources.",
    fix: "Publish a restrictive Content-Security-Policy tailored to your asset origins and script strategy.",
    evidence: {
      whyItMatters:
        "CSP reduces the blast radius of cross-site scripting and helps enforce trusted script and frame origins.",
      exampleSnippet:
        "Content-Security-Policy: default-src 'self'; img-src 'self' https: data:; frame-ancestors 'none'; upgrade-insecure-requests",
      source: "response-header",
    },
    createdAt: subDays(now, 7).toISOString(),
    bookmarked: true,
  },
  {
    id: "finding-2",
    scanId: "scan-1",
    category: "https_tls",
    severity: "medium",
    title: "Strict-Transport-Security is not present",
    description:
      "The site redirects to HTTPS, but HSTS is not visible in the final response, so browsers may still allow insecure downgrade attempts for returning visitors.",
    fix: "Add an HSTS header once HTTPS is fully enforced across the site and subdomains.",
    evidence: {
      whyItMatters:
        "HSTS tells supporting browsers to prefer HTTPS automatically and helps prevent protocol downgrade attacks.",
      exampleSnippet: "Strict-Transport-Security: max-age=31536000; includeSubDomains; preload",
      source: "response-header",
    },
    createdAt: subDays(now, 7).toISOString(),
  },
  {
    id: "finding-3",
    scanId: "scan-1",
    category: "cookies_sessions",
    severity: "medium",
    title: "Session cookie is missing SameSite",
    description:
      "At least one visible cookie was set without an explicit SameSite attribute.",
    fix: "Set SameSite=Lax or SameSite=Strict on session-oriented cookies unless cross-site behavior is required.",
    evidence: {
      whyItMatters:
        "SameSite lowers cross-site request forgery risk and makes cookie behavior more predictable.",
      source: "set-cookie",
      details: ["session_id=<redacted>; Secure; HttpOnly"],
    },
    createdAt: subDays(now, 7).toISOString(),
  },
  {
    id: "finding-4",
    scanId: "scan-1",
    category: "technical_hygiene",
    severity: "low",
    title: "No security.txt policy discovered",
    description:
      "Securejung could not find a public `/.well-known/security.txt` disclosure file.",
    fix: "Publish a concise security.txt file so researchers and partners know how to report issues responsibly.",
    evidence: {
      whyItMatters:
        "A disclosure contact improves coordination when someone spots a real problem.",
      source: "security.txt",
    },
    createdAt: subDays(now, 7).toISOString(),
  },
];

const findings2: ScanFinding[] = [
  {
    id: "finding-5",
    scanId: "scan-2",
    category: "security_headers",
    severity: "medium",
    title: "Permissions-Policy is absent",
    description:
      "The browser is not given an explicit policy for powerful features such as camera, microphone, and geolocation.",
    fix: "Add a narrow Permissions-Policy so unused browser capabilities stay disabled by default.",
    evidence: {
      whyItMatters:
        "Feature policies reduce unnecessary browser surface area exposed to embedded content and third-party scripts.",
      exampleSnippet: "Permissions-Policy: camera=(), microphone=(), geolocation=()",
      source: "response-header",
    },
    createdAt: subDays(now, 2).toISOString(),
  },
  {
    id: "finding-6",
    scanId: "scan-2",
    category: "mixed_content",
    severity: "high",
    title: "HTTPS page references insecure assets",
    description:
      "The HTML contains references to one or more `http://` assets while the page is served over HTTPS.",
    fix: "Serve all linked scripts, images, styles, and frames over HTTPS or self-host them behind your secure origin.",
    evidence: {
      whyItMatters:
        "Mixed content can weaken transport guarantees and trigger browser blocking or degraded integrity.",
      exampleSnippet: "<script src=\"http://legacy-cdn.example.com/widget.js\"></script>",
      source: "page-html",
    },
    createdAt: subDays(now, 2).toISOString(),
  },
  {
    id: "finding-7",
    scanId: "scan-2",
    category: "public_exposure",
    severity: "medium",
    title: "Public page leaks environment-style config names",
    description:
      "Visible markup includes front-end configuration identifiers that look environment-derived.",
    fix: "Review client-side config blocks and expose only values that are intentionally public and documented.",
    evidence: {
      whyItMatters:
        "Public config names are not always secrets, but they often signal accidental leakage or unnecessary deployment detail.",
      source: "page-html",
      details: ["NEXT_PUBLIC_API_URL", "firebaseConfig"],
    },
    createdAt: subDays(now, 2).toISOString(),
    bookmarked: true,
  },
];

const findings3: ScanFinding[] = [
  {
    id: "finding-8",
    scanId: "scan-3",
    category: "security_headers",
    severity: "low",
    title: "Referrer-Policy can be tightened",
    description:
      "The site sets a referrer policy, but it still shares more URL detail than most SaaS products need.",
    fix: "Prefer `strict-origin-when-cross-origin` or a stricter policy if cross-site analytics do not require full paths.",
    evidence: {
      whyItMatters:
        "A tighter referrer policy reduces unnecessary URL leakage to third-party sites.",
      exampleSnippet: "Referrer-Policy: strict-origin-when-cross-origin",
      source: "response-header",
    },
    createdAt: subDays(now, 1).toISOString(),
  },
  {
    id: "finding-9",
    scanId: "scan-3",
    category: "technical_hygiene",
    severity: "low",
    title: "HTML lang attribute is missing",
    description:
      "The root HTML tag does not declare a language attribute.",
    fix: "Set `<html lang=\"en\">` or the primary site language for better accessibility and parser clarity.",
    evidence: {
      whyItMatters:
        "Language metadata improves screen reader behavior and keeps technical hygiene more consistent.",
      source: "page-html",
    },
    createdAt: subDays(now, 1).toISOString(),
  },
];

const recommendations1: ScanRecommendation[] = [
  {
    id: "rec-1",
    scanId: "scan-1",
    priority: 1,
    title: "Deploy a baseline CSP",
    recommendation:
      "Start with a report-only Content-Security-Policy, validate the required asset origins, then enforce it in production.",
    codeExample:
      "Content-Security-Policy: default-src 'self'; img-src 'self' https: data:; script-src 'self' 'unsafe-inline'; object-src 'none'; frame-ancestors 'none'; upgrade-insecure-requests",
    createdAt: subDays(now, 7).toISOString(),
  },
  {
    id: "rec-2",
    scanId: "scan-1",
    priority: 2,
    title: "Lock HTTPS with HSTS",
    recommendation:
      "Once you confirm every route and subdomain is HTTPS-ready, add HSTS to eliminate downgrade opportunities for returning browsers.",
    codeExample: "Strict-Transport-Security: max-age=31536000; includeSubDomains; preload",
    createdAt: subDays(now, 7).toISOString(),
  },
];

const recommendations2: ScanRecommendation[] = [
  {
    id: "rec-3",
    scanId: "scan-2",
    priority: 1,
    title: "Remove insecure third-party asset references",
    recommendation:
      "Replace `http://` asset URLs with HTTPS equivalents or route them through a managed, secure origin you control.",
    createdAt: subDays(now, 2).toISOString(),
  },
  {
    id: "rec-4",
    scanId: "scan-2",
    priority: 2,
    title: "Audit exposed front-end config",
    recommendation:
      "Review every config value embedded in client bundles. Public values should be intentional, documented, and low sensitivity.",
    createdAt: subDays(now, 2).toISOString(),
  },
];

const recommendations3: ScanRecommendation[] = [
  {
    id: "rec-5",
    scanId: "scan-3",
    priority: 1,
    title: "Tighten low-friction browser policies",
    recommendation:
      "Small hygiene fixes like a stricter referrer policy and explicit language metadata improve consistency without major engineering cost.",
    createdAt: subDays(now, 1).toISOString(),
  },
];

function createReport(
  scan: Omit<ScanSummary, "severityCounts" | "highestSeverity">,
  findings: ScanFinding[],
  recommendations: ScanRecommendation[],
  aiSummary: string,
): ScanReport {
  return {
    ...scan,
    severityCounts: severityCounts(findings),
    highestSeverity: highestSeverity(findings),
    findings,
    recommendations,
    riskLevel: riskLevelFromScore(scan.score),
    aiSummary,
    passiveNotice:
      "Passive-only review based on publicly accessible responses, visible HTML, metadata, and browser-facing signals.",
  };
}

export const demoReports: ScanReport[] = [
  createReport(
    {
      id: "scan-1",
      websiteUrl: "https://acme-finance.example",
      score: 72,
      status: "completed",
      scannedAt: subDays(now, 7).toISOString(),
      responseTimeMs: 482,
      notes: "Baseline hardening review before audit week.",
      reportPath: null,
    },
    findings1,
    recommendations1,
    "The site already enforces HTTPS, but it still needs stronger browser security controls. The highest-value wins are a baseline CSP, HSTS, and clearer cookie handling.",
  ),
  createReport(
    {
      id: "scan-2",
      websiteUrl: "https://portal.relayops.io",
      score: 61,
      status: "completed",
      scannedAt: subDays(now, 2).toISOString(),
      responseTimeMs: 731,
      notes: "Investigate recent asset delivery regression.",
      reportPath: null,
    },
    findings2,
    recommendations2,
    "Mixed content and exposed configuration hints are dragging down the score. Fixing those front-end delivery issues should materially reduce risk quickly.",
  ),
  createReport(
    {
      id: "scan-3",
      websiteUrl: "https://status.northline.cloud",
      score: 92,
      status: "completed",
      scannedAt: subDays(now, 1).toISOString(),
      responseTimeMs: 296,
      notes: "Routine trust-center monitoring.",
      reportPath: null,
    },
    findings3,
    recommendations3,
    "This surface is in solid shape. Remaining work is mostly low-risk policy tightening and markup hygiene.",
  ),
];

export function getDemoReport(scanId: string) {
  return demoReports.find((report) => report.id === scanId) ?? null;
}

export function getDemoDashboardData(): DashboardData {
  const scans = demoReports
    .map((report) => ({
      id: report.id,
      websiteUrl: report.websiteUrl,
      score: report.score,
      status: report.status,
      scannedAt: report.scannedAt,
      responseTimeMs: report.responseTimeMs,
      notes: report.notes,
      reportPath: report.reportPath,
      severityCounts: report.severityCounts,
      highestSeverity: report.highestSeverity,
    }))
    .sort((a, b) => +new Date(b.scannedAt) - +new Date(a.scannedAt));

  const averageScore = Math.round(scans.reduce((sum, scan) => sum + scan.score, 0) / scans.length);

  return {
    profile: demoProfile,
    stats: {
      totalScans: scans.length,
      averageScore,
      highestRiskIssue: demoReports[1]?.findings[0]?.title || "None",
      lastScanDate: scans[0]?.scannedAt ?? null,
    },
    trend: scans
      .slice()
      .reverse()
      .map((scan) => ({
        label: new Date(scan.scannedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        score: scan.score,
        date: scan.scannedAt,
      })),
    scans,
    highlightedRecommendations: demoReports.flatMap((report) => report.recommendations).slice(0, 4),
    demoMode: true,
  };
}

