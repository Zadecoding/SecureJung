"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  CalendarDays,
  Search,
  Shield,
  TrendingUp,
} from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { SetupNotice } from "@/components/shared/setup-notice";
import { StatusChip } from "@/components/shared/status-chip";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate, formatDuration } from "@/lib/utils";
import type { DashboardData } from "@/types/security";

const ScoreTrendChart = dynamic(
  () => import("@/components/dashboard/score-trend-chart").then((module) => module.ScoreTrendChart),
  {
    ssr: false,
    loading: () => <div className="h-full rounded-[1.5rem] border border-white/8 bg-white/4" />,
  },
);

const statCards = [
  { key: "totalScans", label: "Total scans", icon: Shield },
  { key: "highestRiskIssue", label: "Highest risk issue", icon: AlertTriangle },
  { key: "averageScore", label: "Average score", icon: TrendingUp },
  { key: "lastScanDate", label: "Last scan", icon: CalendarDays },
] as const;

export function DashboardOverview({ data }: { data: DashboardData }) {
  const [query, setQuery] = useState("");

  const filteredScans = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return data.scans;
    return data.scans.filter((scan) => scan.websiteUrl.toLowerCase().includes(term));
  }, [data.scans, query]);

  const compareHref =
    data.scans.length >= 2
      ? `/compare?left=${data.scans[0]?.id}&right=${data.scans[1]?.id}`
      : "/compare";

  return (
    <div className="space-y-8">
      {data.demoMode ? (
        <SetupNotice
          title="Supabase is not configured yet"
          description="The dashboard is running in demo mode. Configure Supabase to enable authentication, persistent scan history, bookmarks, and Secure Vault report storage."
        />
      ) : null}

      <section className="grid gap-4 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          const value =
            card.key === "lastScanDate"
              ? data.stats.lastScanDate
                ? formatDate(data.stats.lastScanDate)
                : "-"
              : String(data.stats[card.key]);

          return (
            <Card key={card.key} className="rounded-[1.75rem]">
              <CardContent className="flex items-start justify-between p-6">
                <div>
                  <p className="text-xs font-semibold tracking-[0.22em] text-slate-500 uppercase">{card.label}</p>
                  <p className="mt-4 text-2xl font-semibold text-slate-50">{value}</p>
                </div>
                <div className="rounded-2xl border border-cyan-400/16 bg-cyan-400/10 p-3 text-cyan-100">
                  <Icon className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="rounded-[1.75rem]">
          <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
            <div>
              <CardTitle>Score trend</CardTitle>
              <CardDescription>Review how your public-facing security score changes over time.</CardDescription>
            </div>
            <Button asChild variant="glass">
              <Link href="/scan">
                New Scan
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="h-[310px] pt-2">
            {data.trend.length ? (
              <ScoreTrendChart trend={data.trend} />
            ) : (
              <EmptyState
                icon={TrendingUp}
                title="No trend yet"
                description="Run a passive scan to start building a score history and compare posture over time."
                actionHref="/scan"
                actionLabel="Run first scan"
              />
            )}
          </CardContent>
        </Card>

        <Card className="rounded-[1.75rem]">
          <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
            <div>
              <CardTitle>Recommendation queue</CardTitle>
              <CardDescription>Top fixes pulled from your most relevant recent reports.</CardDescription>
            </div>
            <Button asChild variant="outline">
              <Link href={compareHref}>Compare scans</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.highlightedRecommendations.length ? (
              data.highlightedRecommendations.map((recommendation) => (
                <div key={recommendation.id} className="rounded-[1.5rem] border border-white/8 bg-white/4 p-5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-slate-50">{recommendation.title}</p>
                    <div className="rounded-full border border-cyan-400/15 bg-cyan-400/10 px-2.5 py-1 text-[11px] font-semibold tracking-[0.18em] text-cyan-100 uppercase">
                      P{recommendation.priority}
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-7 text-slate-400">{recommendation.recommendation}</p>
                </div>
              ))
            ) : (
              <EmptyState
                icon={Bookmark}
                title="Recommendations will appear here"
                description="Once scans are saved, Securejung will surface the highest-value remediation steps in this queue."
              />
            )}
          </CardContent>
        </Card>
      </section>

      <Card className="rounded-[1.75rem]">
        <CardHeader className="flex-col gap-4 space-y-0 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Recent scans</CardTitle>
            <CardDescription>Search your history, review scores, and jump into full reports.</CardDescription>
          </div>
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by website URL"
              className="pl-10"
            />
          </div>
        </CardHeader>
        <CardContent>
          {filteredScans.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Website</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Highest Risk</TableHead>
                  <TableHead>Response</TableHead>
                  <TableHead>Scanned</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredScans.map((scan) => (
                  <TableRow key={scan.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium text-slate-100">{scan.websiteUrl}</p>
                        <p className="mt-1 text-xs text-slate-500">{scan.notes || "Passive review"}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusChip value={scan.status} />
                    </TableCell>
                    <TableCell className="text-slate-100">{scan.score}</TableCell>
                    <TableCell>
                      {scan.highestSeverity ? <StatusChip value={scan.highestSeverity} /> : <span className="text-slate-500">None</span>}
                    </TableCell>
                    <TableCell>{formatDuration(scan.responseTimeMs)}</TableCell>
                    <TableCell>{formatDate(scan.scannedAt)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/results/${scan.id}`}>View</Link>
                        </Button>
                        <Button asChild size="sm" variant="ghost">
                          <Link href={`/compare?left=${scan.id}&right=${data.scans[0]?.id || scan.id}`}>Compare</Link>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <EmptyState
              icon={Shield}
              title="No scans found"
              description="Try a different search term or launch a new passive review to populate this history."
              actionHref="/scan"
              actionLabel="Run New Scan"
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
