"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { Bookmark, BookmarkCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { ExportButtons } from "@/components/shared/export-buttons";
import { ScoreRing } from "@/components/shared/score-ring";
import { StatusChip } from "@/components/shared/status-chip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { categoryLabels, severityLabels } from "@/lib/constants";
import { toggleBookmarkAction } from "@/lib/actions/scan";
import { formatDateTime, formatDuration } from "@/lib/utils";
import type { ScanFinding, ScanReport } from "@/types/security";

export function ResultsView({
  report,
  allowVaultSave,
  compareHref,
}: {
  report: ScanReport;
  allowVaultSave: boolean;
  compareHref?: string;
}) {
  const [bookmarks, setBookmarks] = useState(() => {
    const initial: Record<string, boolean> = {};
    report.findings.forEach((finding) => {
      initial[finding.id] = Boolean(finding.bookmarked);
    });
    return initial;
  });
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const groupedFindings = useMemo(() => {
    const groups = new Map<string, ScanFinding[]>();
    report.findings.forEach((finding) => {
      const current = groups.get(finding.category) || [];
      current.push(finding);
      groups.set(finding.category, current);
    });
    return Array.from(groups.entries());
  }, [report.findings]);

  return (
    <div className="space-y-8">
      <section className="grid gap-5 xl:grid-cols-[0.78fr_1.22fr]">
        <Card className="rounded-[1.75rem]">
          <CardContent className="flex h-full flex-col items-center justify-center p-8 text-center">
            <ScoreRing score={report.score} />
            <p className="mt-5 text-sm font-semibold tracking-[0.22em] text-slate-500 uppercase">{report.riskLevel} Risk</p>
            <p className="mt-3 max-w-sm text-sm leading-7 text-slate-400">{report.passiveNotice}</p>
            <div className="mt-6 grid w-full gap-3 text-left sm:grid-cols-2">
              <div className="rounded-[1.5rem] border border-white/8 bg-white/4 p-4">
                <p className="text-xs font-semibold tracking-[0.18em] text-slate-500 uppercase">Scanned</p>
                <p className="mt-2 text-sm text-slate-100">{formatDateTime(report.scannedAt)}</p>
              </div>
              <div className="rounded-[1.5rem] border border-white/8 bg-white/4 p-4">
                <p className="text-xs font-semibold tracking-[0.18em] text-slate-500 uppercase">Response time</p>
                <p className="mt-2 text-sm text-slate-100">{formatDuration(report.responseTimeMs)}</p>
              </div>
            </div>
            <div className="mt-6 w-full">
              <ExportButtons report={report} allowVaultSave={allowVaultSave} />
            </div>
            {compareHref ? (
              <Button asChild variant="outline" className="mt-4">
                <Link href={compareHref}>Compare With Another Scan</Link>
              </Button>
            ) : null}
          </CardContent>
        </Card>

        <div className="grid gap-5">
          <Card className="rounded-[1.75rem]">
            <CardHeader>
              <Badge variant="secondary" className="mb-3 w-fit">AI Generated Next Steps</Badge>
              <CardTitle>Recommended next steps</CardTitle>
              <CardDescription>{report.aiSummary}</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              {report.recommendations.map((recommendation) => (
                <div key={recommendation.id} className="rounded-[1.5rem] border border-white/8 bg-white/4 p-5">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-base font-semibold text-slate-50">{recommendation.title}</h3>
                    <Badge variant="secondary">P{recommendation.priority}</Badge>
                  </div>
                  <p className="mt-3 text-sm leading-7 text-slate-400">{recommendation.recommendation}</p>
                  {recommendation.codeExample ? (
                    <pre className="mt-4 overflow-x-auto rounded-2xl border border-white/8 bg-slate-950/70 p-4 text-xs text-cyan-100">
                      <code>{recommendation.codeExample}</code>
                    </pre>
                  ) : null}
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="grid gap-4 sm:grid-cols-4">
            {Object.entries(report.severityCounts).map(([severity, count]) => (
              <Card key={severity} className="rounded-[1.5rem]">
                <CardContent className="p-5">
                  <p className="text-xs font-semibold tracking-[0.18em] text-slate-500 uppercase">
                    {severityLabels[severity as keyof typeof severityLabels]}
                  </p>
                  <p className="mt-3 text-3xl font-semibold text-slate-50">{count}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <Card className="rounded-[1.75rem]">
        <CardHeader>
          <CardTitle>Priority fix plan</CardTitle>
          <CardDescription>Start with the highest-severity items and work down the queue.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 lg:grid-cols-3">
          {report.recommendations.map((recommendation) => (
            <div key={recommendation.id} className="rounded-[1.5rem] border border-white/8 bg-white/4 p-5">
              <div className="flex items-center justify-between gap-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-cyan-400/15 bg-cyan-400/10 text-sm font-semibold text-cyan-100">
                  {recommendation.priority}
                </div>
                <Sparkles className="h-4 w-4 text-cyan-200" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-50">{recommendation.title}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-400">{recommendation.recommendation}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="rounded-[1.75rem]">
        <CardHeader>
          <CardTitle>Detailed findings</CardTitle>
          <CardDescription>Grouped by category with explanation, impact, remediation, and examples.</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue={groupedFindings[0]?.[0] || "all"}>
            <TabsList className="mb-6 h-auto flex-wrap justify-start rounded-[1.5rem] px-2 py-2">
              {groupedFindings.map(([category]) => (
                <TabsTrigger key={category} value={category} className="my-1">
                  {categoryLabels[category as keyof typeof categoryLabels]}
                </TabsTrigger>
              ))}
            </TabsList>
            {groupedFindings.map(([category, findings]) => (
              <TabsContent key={category} value={category} className="grid gap-4">
                {findings.map((finding) => (
                  <div key={finding.id} className="rounded-[1.5rem] border border-white/8 bg-white/4 p-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="text-lg font-semibold text-slate-50">{finding.title}</h3>
                          <StatusChip value={finding.severity} />
                        </div>
                        <p className="mt-3 text-sm leading-7 text-slate-400">{finding.description}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        disabled={isPending && pendingId === finding.id}
                        onClick={() => {
                          setPendingId(finding.id);
                          startTransition(async () => {
                            const response = await toggleBookmarkAction(
                              finding.id,
                              Boolean(bookmarks[finding.id]),
                            );
                            if (!response.success) {
                              toast.error("Bookmarks require Supabase-backed persistence.");
                              return;
                            }
                            setBookmarks((current) => ({
                              ...current,
                              [finding.id]: Boolean(response.bookmarked),
                            }));
                            toast.success(response.bookmarked ? "Finding bookmarked." : "Bookmark removed.");
                          });
                        }}
                      >
                        {bookmarks[finding.id] ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                      </Button>
                    </div>
                    <div className="mt-5 grid gap-4 lg:grid-cols-2">
                      <div className="rounded-[1.4rem] border border-white/8 bg-slate-950/55 p-4">
                        <p className="text-xs font-semibold tracking-[0.18em] text-slate-500 uppercase">Why it matters</p>
                        <p className="mt-3 text-sm leading-7 text-slate-300">{finding.evidence.whyItMatters}</p>
                      </div>
                      <div className="rounded-[1.4rem] border border-white/8 bg-slate-950/55 p-4">
                        <p className="text-xs font-semibold tracking-[0.18em] text-slate-500 uppercase">How to fix it</p>
                        <p className="mt-3 text-sm leading-7 text-slate-300">{finding.fix}</p>
                      </div>
                    </div>
                    {finding.evidence.details?.length ? (
                      <div className="mt-4 rounded-[1.4rem] border border-white/8 bg-slate-950/55 p-4">
                        <p className="text-xs font-semibold tracking-[0.18em] text-slate-500 uppercase">Observed evidence</p>
                        <ul className="mt-3 space-y-2 text-sm text-slate-300">
                          {finding.evidence.details.map((detail) => (
                            <li key={detail}>{detail}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    {finding.evidence.exampleSnippet ? (
                      <pre className="mt-4 overflow-x-auto rounded-2xl border border-white/8 bg-slate-950/70 p-4 text-xs text-cyan-100">
                        <code>{finding.evidence.exampleSnippet}</code>
                      </pre>
                    ) : null}
                  </div>
                ))}
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

