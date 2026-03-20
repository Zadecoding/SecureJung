import { demoReports, getDemoDashboardData, getDemoReport } from "@/lib/mock-data";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { riskLevelFromScore } from "@/lib/utils";
import type { Database } from "@/types/database";
import type {
  DashboardData,
  ScanFinding,
  ScanRecommendation,
  ScanReport,
  ScanSummary,
  Severity,
  ViewerContext,
} from "@/types/security";

type ScanRow = Database["public"]["Tables"]["scans"]["Row"];
type FindingRow = Database["public"]["Tables"]["scan_findings"]["Row"];
type RecommendationRow = Database["public"]["Tables"]["scan_recommendations"]["Row"];
type BookmarkRow = Database["public"]["Tables"]["bookmarks"]["Row"];

function emptyCounts(): Record<Severity, number> {
  return { critical: 0, high: 0, medium: 0, low: 0 };
}

function mapSeverityCounts(findings: Pick<ScanFinding, "severity">[]) {
  return findings.reduce((acc, finding) => {
    acc[finding.severity] += 1;
    return acc;
  }, emptyCounts());
}

function highestSeverity(counts: Record<Severity, number>): Severity | null {
  if (counts.critical) return "critical";
  if (counts.high) return "high";
  if (counts.medium) return "medium";
  if (counts.low) return "low";
  return null;
}

function mapFinding(
  row: Database["public"]["Tables"]["scan_findings"]["Row"],
  bookmarked: boolean,
): ScanFinding {
  const evidence = (row.evidence_json ?? {}) as ScanFinding["evidence"];

  return {
    id: row.id,
    scanId: row.scan_id,
    category: row.category as ScanFinding["category"],
    severity: row.severity as Severity,
    title: row.title,
    description: row.description,
    fix: row.fix,
    evidence,
    createdAt: row.created_at,
    bookmarked,
  };
}

function mapRecommendation(
  row: Database["public"]["Tables"]["scan_recommendations"]["Row"],
): ScanRecommendation {
  return {
    id: row.id,
    scanId: row.scan_id,
    priority: row.priority,
    title: row.title,
    recommendation: row.recommendation,
    codeExample: row.code_example || undefined,
    createdAt: row.created_at,
  };
}

export async function getDashboardData(viewer: ViewerContext): Promise<DashboardData> {
  if (viewer.demoMode || !isSupabaseConfigured) {
    return getDemoDashboardData();
  }

  const supabase = await createSupabaseServerClient();
  const { data: scanRowsData, error: scanError } = await supabase
    .from("scans")
    .select("*")
    .eq("user_id", viewer.profile.userId)
    .order("scanned_at", { ascending: false });

  if (scanError) {
    throw scanError;
  }

  const scanRows = (scanRowsData ?? []) as ScanRow[];

  if (!scanRows.length) {
    return {
      profile: viewer.profile,
      stats: {
        totalScans: 0,
        averageScore: 0,
        highestRiskIssue: "No findings yet",
        lastScanDate: null,
      },
      trend: [],
      scans: [],
      highlightedRecommendations: [],
      demoMode: false,
    };
  }

  const scanIds = scanRows.map((scan) => scan.id);
  const [{ data: findingsRowsData, error: findingsError }, { data: recommendationRowsData, error: recommendationError }] =
    await Promise.all([
      supabase.from("scan_findings").select("*").in("scan_id", scanIds),
      supabase.from("scan_recommendations").select("*").in("scan_id", scanIds).order("priority"),
    ]);

  if (findingsError) {
    throw findingsError;
  }

  if (recommendationError) {
    throw recommendationError;
  }

  const findingsRows = (findingsRowsData ?? []) as FindingRow[];
  const recommendationRows = (recommendationRowsData ?? []) as RecommendationRow[];

  const findingsByScan = new Map<string, ScanFinding[]>();
  const recommendationsByScan = new Map<string, ScanRecommendation[]>();

  findingsRows.forEach((row) => {
    const current = findingsByScan.get(row.scan_id) || [];
    current.push(mapFinding(row, false));
    findingsByScan.set(row.scan_id, current);
  });

  recommendationRows.forEach((row) => {
    const current = recommendationsByScan.get(row.scan_id) || [];
    current.push(mapRecommendation(row));
    recommendationsByScan.set(row.scan_id, current);
  });

  const scans: ScanSummary[] = scanRows.map((scan) => {
    const findings = findingsByScan.get(scan.id) || [];
    const severityCounts = mapSeverityCounts(findings);

    return {
      id: scan.id,
      websiteUrl: scan.website_url,
      score: scan.score,
      status: scan.status,
      scannedAt: scan.scanned_at,
      responseTimeMs: scan.response_time_ms,
      notes: scan.notes,
      reportPath: scan.report_path,
      severityCounts,
      highestSeverity: highestSeverity(severityCounts),
    };
  });

  const allRecommendations = scanIds.flatMap((scanId) => recommendationsByScan.get(scanId) || []);
  const averageScore = Math.round(scans.reduce((sum, scan) => sum + scan.score, 0) / scans.length);
  const highestRiskFinding = scanIds
    .flatMap((scanId) => findingsByScan.get(scanId) || [])
    .sort((a, b) => {
      const order = { critical: 4, high: 3, medium: 2, low: 1 };
      return order[b.severity] - order[a.severity];
    })[0];

  return {
    profile: viewer.profile,
    stats: {
      totalScans: scans.length,
      averageScore,
      highestRiskIssue: highestRiskFinding?.title || "No findings yet",
      lastScanDate: scans[0]?.scannedAt ?? null,
    },
    trend: scans
      .slice()
      .reverse()
      .map((scan) => ({
        label: new Date(scan.scannedAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        score: scan.score,
        date: scan.scannedAt,
      })),
    scans,
    highlightedRecommendations: allRecommendations.slice(0, 6),
    demoMode: false,
  };
}

export async function getScanReport(scanId: string, viewer: ViewerContext): Promise<ScanReport | null> {
  if (viewer.demoMode || !isSupabaseConfigured) {
    return getDemoReport(scanId);
  }

  const supabase = await createSupabaseServerClient();
  const { data: scanRowData, error: scanError } = await supabase
    .from("scans")
    .select("*")
    .eq("id", scanId)
    .eq("user_id", viewer.profile.userId)
    .maybeSingle();

  if (scanError) {
    throw scanError;
  }

  const scanRow = scanRowData as ScanRow | null;

  if (!scanRow) {
    return null;
  }

  const [findingsResult, recommendationsResult, bookmarksResult] = await Promise.all([
    supabase.from("scan_findings").select("*").eq("scan_id", scanId).order("created_at"),
    supabase.from("scan_recommendations").select("*").eq("scan_id", scanId).order("priority"),
    supabase
      .from("bookmarks")
      .select("finding_id")
      .eq("user_id", viewer.profile.userId),
  ]);

  if (findingsResult.error) {
    throw findingsResult.error;
  }

  if (recommendationsResult.error) {
    throw recommendationsResult.error;
  }

  if (bookmarksResult.error) {
    throw bookmarksResult.error;
  }

  const bookmarkRows = (bookmarksResult.data ?? []) as BookmarkRow[];
  const findingRows = (findingsResult.data ?? []) as FindingRow[];
  const recommendationRows = (recommendationsResult.data ?? []) as RecommendationRow[];

  const bookmarkSet = new Set(bookmarkRows.map((bookmark) => bookmark.finding_id));
  const findings = findingRows.map((row) => mapFinding(row, bookmarkSet.has(row.id)));
  const severityCounts = mapSeverityCounts(findings);
  const recommendations = recommendationRows.map(mapRecommendation);

  return {
    id: scanRow.id,
    websiteUrl: scanRow.website_url,
    score: scanRow.score,
    status: scanRow.status,
    scannedAt: scanRow.scanned_at,
    responseTimeMs: scanRow.response_time_ms,
    notes: scanRow.notes,
    reportPath: scanRow.report_path,
    severityCounts,
    highestSeverity: highestSeverity(severityCounts),
    findings,
    recommendations,
    riskLevel: riskLevelFromScore(scanRow.score),
    aiSummary:
      recommendations[0]?.recommendation ||
      "Securejung completed a passive review and prioritized the findings shown below.",
    passiveNotice:
      "Passive-only review based on public responses, visible HTML, metadata, and browser-facing signals.",
  };
}

export async function getScanReportsForCompare(
  ids: string[],
  viewer: ViewerContext,
): Promise<ScanReport[]> {
  if (viewer.demoMode || !isSupabaseConfigured) {
    return ids
      .map((id) => demoReports.find((report) => report.id === id))
      .filter((report): report is ScanReport => Boolean(report));
  }

  const reports = await Promise.all(ids.map((id) => getScanReport(id, viewer)));
  return reports.filter((report): report is ScanReport => Boolean(report));
}

