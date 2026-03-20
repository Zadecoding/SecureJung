"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import { LoaderCircle, ShieldCheck, Sparkles, TimerReset } from "lucide-react";
import { toast } from "sonner";

import { ExportButtons } from "@/components/shared/export-buttons";
import { ScoreRing } from "@/components/shared/score-ring";
import { StatusChip } from "@/components/shared/status-chip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { scanSteps } from "@/lib/constants";
import { runScanAction } from "@/lib/actions/scan";
import { formatDuration } from "@/lib/utils";
import type { ScanReport } from "@/types/security";

export function ScanWorkspace({ demoMode }: { demoMode: boolean }) {
  const [websiteUrl, setWebsiteUrl] = useState("https://example.com");
  const [result, setResult] = useState<ScanReport | null>(null);
  const [persisted, setPersisted] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!isPending) return;

    const interval = window.setInterval(() => {
      setCurrentStep((step) => Math.min(step + 1, scanSteps.length - 1));
      setProgress((value) => Math.min(value + 22, 92));
    }, 1100);

    return () => window.clearInterval(interval);
  }, [isPending]);

  const summaryFindings = useMemo(() => result?.findings.slice(0, 4) || [], [result]);
  const summaryRecommendations = useMemo(() => result?.recommendations.slice(0, 3) || [], [result]);

  function handleSubmit() {
    if (!/^(https?:\/\/)?[a-z0-9.-]+\.[a-z]{2,}/i.test(websiteUrl.trim())) {
      toast.error("Enter a valid website URL.");
      return;
    }

    setResult(null);
    setPersisted(false);
    setCurrentStep(0);
    setProgress(8);

    startTransition(async () => {
      try {
        const payload = await runScanAction({ websiteUrl });
        setProgress(100);
        setResult(payload.report);
        setPersisted(payload.persisted);
        toast.success(
          payload.persisted
            ? "Passive scan completed and saved to your history."
            : "Passive scan completed in demo mode.",
        );
      } catch (error) {
        setProgress(0);
        toast.error(error instanceof Error ? error.message : "Scan failed.");
      }
    });
  }

  return (
    <div className="space-y-8">
      <Card className="rounded-[1.75rem]">
        <CardHeader>
          <Badge variant="secondary" className="mb-3 w-fit">Passive-only scan</Badge>
          <CardTitle className="text-3xl">Run a public security review</CardTitle>
          <CardDescription className="max-w-3xl text-base leading-7">
            Securejung will fetch only publicly accessible responses, visible HTML, metadata, and safe text endpoints like `robots.txt` and `security.txt`.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="website-url" className="text-sm font-medium text-slate-200">
                Website URL
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Input
                  id="website-url"
                  value={websiteUrl}
                  onChange={(event) => setWebsiteUrl(event.target.value)}
                  placeholder="https://your-site.com"
                  className="h-12 flex-1"
                />
                <Button onClick={handleSubmit} disabled={isPending} className="sm:min-w-44">
                  {isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
                  {isPending ? "Scanning..." : "Start Scan"}
                </Button>
              </div>
            </div>

            <div className="rounded-[1.5rem] border border-white/8 bg-white/4 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold tracking-[0.22em] text-slate-500 uppercase">Estimated Steps</p>
                  <p className="mt-2 text-sm text-slate-300">Public fetch, header review, visible asset checks, and prioritized guidance.</p>
                </div>
                <TimerReset className="h-5 w-5 text-cyan-200" />
              </div>
              <div className="mt-5">
                <Progress value={isPending ? progress : result ? 100 : 0} />
              </div>
              <div className="mt-5 grid gap-3">
                {scanSteps.map((step, index) => (
                  <div
                    key={step}
                    className={`rounded-2xl border px-4 py-3 text-sm transition-all ${
                      (isPending && index === currentStep) || (!isPending && result && index === scanSteps.length - 1)
                        ? "border-cyan-400/18 bg-cyan-400/10 text-cyan-100"
                        : "border-white/8 bg-slate-950/35 text-slate-400"
                    }`}
                  >
                    {step}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-[1.75rem] border border-white/8 bg-slate-950/45 p-6">
            <p className="text-xs font-semibold tracking-[0.22em] text-slate-500 uppercase">Safety boundary</p>
            <h3 className="mt-3 text-xl font-semibold text-slate-50">No intrusive testing</h3>
            <p className="mt-3 text-sm leading-7 text-slate-400">
              Securejung never performs brute-force login attempts, hidden endpoint probing, exploit validation, or access to non-public systems.
            </p>
            <div className="mt-6 space-y-3">
              {[
                "HTTPS posture and redirects",
                "Visible response headers",
                "Mixed content references",
                "Cookie flag hints",
                "Public config and metadata clues",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 rounded-2xl border border-white/8 bg-white/4 px-4 py-3 text-sm text-slate-300">
                  <Sparkles className="h-4 w-4 text-cyan-200" />
                  {item}
                </div>
              ))}
            </div>
            {demoMode ? (
              <p className="mt-6 text-xs leading-6 text-amber-200/80">
                Demo mode can run the passive scan preview, but saved history and vault snapshots require Supabase.
              </p>
            ) : null}
          </div>
        </CardContent>
      </Card>

      {result ? (
        <div className="grid gap-5 xl:grid-cols-[0.86fr_1.14fr]">
          <Card className="rounded-[1.75rem]">
            <CardContent className="flex h-full flex-col items-center justify-center p-8 text-center">
              <ScoreRing score={result.score} />
              <p className="mt-5 text-sm font-semibold tracking-[0.22em] text-slate-500 uppercase">{result.riskLevel} Risk</p>
              <p className="mt-3 max-w-sm text-sm leading-7 text-slate-400">{result.aiSummary}</p>
              <div className="mt-6 grid w-full gap-3 text-left sm:grid-cols-2">
                <div className="rounded-[1.5rem] border border-white/8 bg-white/4 p-4">
                  <p className="text-xs font-semibold tracking-[0.18em] text-slate-500 uppercase">Response time</p>
                  <p className="mt-2 text-lg font-semibold text-slate-50">{formatDuration(result.responseTimeMs)}</p>
                </div>
                <div className="rounded-[1.5rem] border border-white/8 bg-white/4 p-4">
                  <p className="text-xs font-semibold tracking-[0.18em] text-slate-500 uppercase">Highest severity</p>
                  <div className="mt-2">
                    {result.highestSeverity ? <StatusChip value={result.highestSeverity} /> : <span className="text-sm text-slate-400">None</span>}
                  </div>
                </div>
              </div>
              <div className="mt-6 w-full">
                <ExportButtons report={result} allowVaultSave={persisted} />
              </div>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                {persisted ? (
                  <Button asChild variant="glass">
                    <Link href={`/results/${result.id}`}>Open Detailed Report</Link>
                  </Button>
                ) : null}
                {persisted ? (
                  <Button asChild variant="outline">
                    <Link href="/dashboard">View Dashboard</Link>
                  </Button>
                ) : null}
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-5">
            <Card className="rounded-[1.75rem]">
              <CardHeader>
                <CardTitle>Top issues</CardTitle>
                <CardDescription>Highest-priority findings from the latest passive review.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4">
                {summaryFindings.length ? (
                  summaryFindings.map((finding) => (
                    <div key={finding.id} className="rounded-[1.5rem] border border-white/8 bg-white/4 p-5">
                      <div className="flex items-center justify-between gap-4">
                        <h3 className="text-base font-semibold text-slate-50">{finding.title}</h3>
                        <StatusChip value={finding.severity} />
                      </div>
                      <p className="mt-3 text-sm leading-7 text-slate-400">{finding.description}</p>
                      <p className="mt-3 text-sm text-cyan-100">Fix: {finding.fix}</p>
                    </div>
                  ))
                ) : (
                  <div className="rounded-[1.5rem] border border-emerald-400/18 bg-emerald-400/8 p-5 text-sm leading-7 text-emerald-100">
                    No notable issues were detected in this passive review.
                  </div>
                )}
              </CardContent>
            </Card>
            <Card className="rounded-[1.75rem]">
              <CardHeader>
                <CardTitle>Recommended next steps</CardTitle>
                <CardDescription>Securejung turns findings into an ordered remediation queue.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4">
                {summaryRecommendations.map((recommendation) => (
                  <div key={recommendation.id} className="rounded-[1.5rem] border border-white/8 bg-white/4 p-5">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-base font-semibold text-slate-50">{recommendation.title}</h3>
                      <Badge variant="secondary">P{recommendation.priority}</Badge>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-slate-400">{recommendation.recommendation}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      ) : null}
    </div>
  );
}

