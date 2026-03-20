import Link from "next/link";
import { ArrowRightLeft, GitCompareArrows, ScanLine } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { ScoreRing } from "@/components/shared/score-ring";
import { StatusChip } from "@/components/shared/status-chip";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { categoryLabels } from "@/lib/constants";
import { getDashboardData, getScanReportsForCompare } from "@/lib/data/scans";
import { requireViewerContext } from "@/lib/data/viewer";
import { formatDateTime } from "@/lib/utils";

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ left?: string; right?: string }>;
}) {
  const viewer = await requireViewerContext();
  const dashboard = await getDashboardData(viewer);

  if (dashboard.scans.length < 2) {
    return (
      <EmptyState
        icon={ArrowRightLeft}
        title="Not enough scans to compare"
        description="Run at least two passive scans so Securejung can show score movement, finding differences, and remediation progress side by side."
        actionHref="/scan"
        actionLabel="Run New Scan"
      />
    );
  }

  const params = await searchParams;
  const ids = [params.left || dashboard.scans[0].id, params.right || dashboard.scans[1].id];
  const reports = await getScanReportsForCompare(ids, viewer);
  const [left, right] = reports;

  if (!left || !right) {
    return (
      <EmptyState
        icon={GitCompareArrows}
        title="Comparison targets missing"
        description="Select two saved scans from your history to open a side-by-side comparison view."
        actionHref="/dashboard"
        actionLabel="Back To Dashboard"
      />
    );
  }

  const scoreDelta = right.score - left.score;
  const severityDelta = right.severityCounts.high + right.severityCounts.critical - (left.severityCounts.high + left.severityCounts.critical);
  const newest = [left, right].sort((a, b) => +new Date(b.scannedAt) - +new Date(a.scannedAt))[0];

  return (
    <div className="space-y-8">
      <section className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <Card className="rounded-[1.75rem]">
          <CardHeader>
            <CardTitle>Comparison summary</CardTitle>
            <CardDescription>
              Review score movement, severity shifts, and the highest-priority changes across two saved passive scans.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-[1.5rem] border border-white/8 bg-white/4 p-5">
              <p className="text-xs font-semibold tracking-[0.18em] text-slate-500 uppercase">Score delta</p>
              <p className={`mt-3 text-3xl font-semibold ${scoreDelta >= 0 ? "text-emerald-300" : "text-rose-300"}`}>
                {scoreDelta >= 0 ? "+" : ""}
                {scoreDelta}
              </p>
            </div>
            <div className="rounded-[1.5rem] border border-white/8 bg-white/4 p-5">
              <p className="text-xs font-semibold tracking-[0.18em] text-slate-500 uppercase">Critical + High delta</p>
              <p className={`mt-3 text-3xl font-semibold ${severityDelta <= 0 ? "text-emerald-300" : "text-amber-300"}`}>
                {severityDelta > 0 ? "+" : ""}
                {severityDelta}
              </p>
            </div>
            <div className="rounded-[1.5rem] border border-white/8 bg-white/4 p-5">
              <p className="text-xs font-semibold tracking-[0.18em] text-slate-500 uppercase">Most recent scan</p>
              <p className="mt-3 text-sm font-semibold text-slate-50">{newest.websiteUrl}</p>
              <p className="mt-1 text-sm text-slate-500">{formatDateTime(newest.scannedAt)}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-[1.75rem]">
          <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
            <div>
              <CardTitle>Next recommended move</CardTitle>
              <CardDescription>Compare where posture improved and which issues still deserve attention.</CardDescription>
            </div>
            <Button asChild variant="outline">
              <Link href="/scan">
                <ScanLine className="h-4 w-4" />
                Run Another Scan
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="grid gap-4">
            {[left, right].map((report) => (
              <div key={report.id} className="rounded-[1.5rem] border border-white/8 bg-white/4 p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-50">{report.websiteUrl}</p>
                    <p className="mt-1 text-sm text-slate-500">{formatDateTime(report.scannedAt)}</p>
                  </div>
                  <StatusChip value={report.riskLevel.toLowerCase()} />
                </div>
                <p className="mt-3 text-sm leading-7 text-slate-400">{report.aiSummary}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        {[left, right].map((report) => (
          <Card key={report.id} className="rounded-[1.75rem]">
            <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
              <div>
                <CardTitle>{report.websiteUrl}</CardTitle>
                <CardDescription>{formatDateTime(report.scannedAt)}</CardDescription>
              </div>
              <ScoreRing score={report.score} size={120} />
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-4">
                {Object.entries(report.severityCounts).map(([severity, count]) => (
                  <div key={severity} className="rounded-[1.4rem] border border-white/8 bg-white/4 p-4 text-center">
                    <p className="text-xs font-semibold tracking-[0.18em] text-slate-500 uppercase">{severity}</p>
                    <p className="mt-2 text-2xl font-semibold text-slate-50">{count}</p>
                  </div>
                ))}
              </div>
              <div className="space-y-3">
                {report.findings.slice(0, 4).map((finding) => (
                  <div key={finding.id} className="rounded-[1.4rem] border border-white/8 bg-slate-950/55 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-50">{finding.title}</p>
                        <p className="mt-1 text-xs tracking-[0.18em] text-slate-500 uppercase">
                          {categoryLabels[finding.category]}
                        </p>
                      </div>
                      <StatusChip value={finding.severity} />
                    </div>
                    <p className="mt-3 text-sm leading-7 text-slate-400">{finding.fix}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}

