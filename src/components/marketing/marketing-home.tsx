"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Lock,
  Radar,
  Shield,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";

import { AnimatedSection } from "@/components/shared/animated-section";
import { Logo } from "@/components/shared/logo";
import { ScoreRing } from "@/components/shared/score-ring";
import { SectionHeading } from "@/components/shared/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const pulseChecks = ["TLS", "Headers", "Cookies", "Mixed Content", "Public Config", "security.txt"];
const heroStats = [
  { label: "Passive only", value: "No intrusive probing" },
  { label: "Fix queue", value: "Prioritized next steps" },
  { label: "Report vault", value: "Supabase-backed storage" },
];
const features = [
  {
    title: "Public-signal review",
    description: "Headers, redirects, cookies, visible markup, and safe discovery endpoints.",
    icon: Radar,
  },
  {
    title: "Readable fix plans",
    description: "Each issue is translated into impact, remediation, and example snippets.",
    icon: Sparkles,
  },
  {
    title: "Team-ready history",
    description: "Track trends, compare scans, save reports, and bookmark what matters.",
    icon: Shield,
  },
];
const workflow = [
  {
    step: "01",
    title: "Collect",
    description: "Resolve the public origin and inspect browser-facing responses.",
  },
  {
    step: "02",
    title: "Rank",
    description: "Score risk by severity and practical hardening impact.",
  },
  {
    step: "03",
    title: "Ship fixes",
    description: "Move through a clean fix queue instead of scanner noise.",
  },
];
const trustPairs = [
  { title: "Checks", items: ["HTTPS posture", "Security headers", "Cookie flags", "Mixed content", "Public hints"] },
  { title: "Never does", items: ["Brute force", "Exploit testing", "Private network access", "Hidden access mechanisms", "Destructive actions"] },
];
const testimonials = [
  { quote: "Clean enough for leadership, specific enough for engineering.", author: "Alicia Brooks" },
  { quote: "We stopped wasting time on low-value scanner noise.", author: "Jon Alvarez" },
];
const faqs = [
  {
    question: "Does Securejung run intrusive scans?",
    answer: "No. It is limited to passive, publicly accessible signals only.",
  },
  {
    question: "Can I use it before a penetration test?",
    answer: "Yes. It is well suited for baseline hardening before deeper manual review.",
  },
  {
    question: "Will results persist?",
    answer: "Yes, once Supabase is configured. Until then, the app runs in demo mode.",
  },
];

function HeaderActions({
  isAuthenticated,
}: {
  isAuthenticated: boolean;
}) {
  if (isAuthenticated) {
    return (
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" className="hidden sm:inline-flex">
          <Link href="/dashboard">Dashboard</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/scan">New Scan</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <Button asChild variant="ghost" className="hidden sm:inline-flex">
        <Link href="/login">Login</Link>
      </Button>
      <Button asChild variant="outline">
        <Link href="/signup">Create Account</Link>
      </Button>
    </div>
  );
}

export function MarketingHome({
  isAuthenticated,
  viewerName,
}: {
  isAuthenticated: boolean;
  viewerName: string | null;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative overflow-hidden">
      <div className="cyber-orb top-0 left-0 h-72 w-72 bg-cyan-400/22" />
      <div className="cyber-orb top-24 right-0 h-80 w-80 bg-violet-500/18" />

      <header className="sticky top-0 z-40 border-b border-white/6 bg-slate-950/55 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 sm:px-10">
          <Logo />
          <nav className="hidden items-center gap-8 text-sm text-slate-300 lg:flex">
            <a href="#features" className="hover:text-slate-50">Features</a>
            <a href="#flow" className="hover:text-slate-50">Flow</a>
            <a href="#trust" className="hover:text-slate-50">Trust</a>
            <a href="#faq" className="hover:text-slate-50">FAQ</a>
          </nav>
          <HeaderActions isAuthenticated={isAuthenticated} />
        </div>
      </header>

      <main>
        <section className="px-6 pb-20 pt-14 sm:px-10 sm:pt-20 lg:pb-24">
          <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
            <AnimatedSection className="relative z-10">
              <Badge variant="secondary" className="mb-5">Passive AI Website Security Reviews</Badge>
              <h1 className="max-w-4xl text-5xl font-semibold leading-[1.02] tracking-tight text-slate-50 sm:text-6xl lg:text-7xl">
                Website security guidance that feels calm, clear, and fast.
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-400 sm:text-xl">
                Securejung watches only public website signals, ranks the real risks, and hands your team a clean remediation plan.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg" className="group">
                  <Link href={isAuthenticated ? "/scan" : "/signup"}>
                    {isAuthenticated ? "Run New Scan" : "Scan My Website"}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href={isAuthenticated ? "/dashboard" : "/login"}>
                    {isAuthenticated ? "Open Dashboard" : "Login"}
                  </Link>
                </Button>
              </div>
              <div className="mt-7 flex flex-wrap gap-2 text-xs tracking-[0.22em] text-slate-500 uppercase">
                {pulseChecks.map((item) => (
                  <span key={item} className="rounded-full border border-white/8 bg-white/4 px-3 py-2">
                    {item}
                  </span>
                ))}
              </div>
              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                {heroStats.map((item) => (
                  <div key={item.label} className="rounded-[1.4rem] border border-white/8 bg-white/4 px-5 py-4">
                    <p className="text-[11px] font-semibold tracking-[0.2em] text-slate-500 uppercase">{item.label}</p>
                    <p className="mt-2 text-sm text-slate-200">{item.value}</p>
                  </div>
                ))}
              </div>
              {isAuthenticated && viewerName ? (
                <p className="mt-5 text-sm text-cyan-200">Signed in as {viewerName}. Product actions are ready.</p>
              ) : null}
            </AnimatedSection>

            <AnimatedSection delay={0.08} className="relative">
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 28, scale: 0.98 }}
                animate={reduceMotion ? {} : { opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                className="relative"
              >
                <div className="absolute inset-x-10 top-8 h-px bg-gradient-to-r from-transparent via-cyan-300/70 to-transparent [animation:pulse-line_3.5s_ease-in-out_infinite]" />
                <Card className="data-grid overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/45">
                  <CardContent className="relative p-6 sm:p-8 lg:p-9">
                    <div className="relative z-10 grid gap-5 lg:grid-cols-[0.78fr_1.22fr]">
                      <div className="rounded-[1.75rem] border border-white/8 bg-slate-950/60 p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs font-semibold tracking-[0.22em] text-slate-500 uppercase">Live score</p>
                            <h2 className="mt-2 text-lg font-semibold text-slate-50">Production preview</h2>
                          </div>
                          <ShieldCheck className="h-5 w-5 text-cyan-200" />
                        </div>
                        <div className="mt-6 flex justify-center">
                          <ScoreRing score={86} size={150} />
                        </div>
                        <div className="mt-6 grid gap-3">
                          {[
                            { label: "Critical", value: 0 },
                            { label: "High", value: 1 },
                            { label: "Medium", value: 2 },
                            { label: "Low", value: 4 },
                          ].map((item) => (
                            <div key={item.label} className="flex items-center justify-between rounded-2xl border border-white/8 bg-white/4 px-4 py-3 text-sm text-slate-300">
                              <span>{item.label}</span>
                              <span>{item.value}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="grid gap-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                          {[
                            { title: "Headers", value: "CSP missing", tone: "text-amber-200" },
                            { title: "Transport", value: "HTTPS solid", tone: "text-emerald-200" },
                            { title: "Cookies", value: "SameSite needed", tone: "text-cyan-100" },
                            { title: "Exposure", value: "Config hints visible", tone: "text-violet-200" },
                          ].map((item, index) => (
                            <motion.div
                              key={item.title}
                              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                              animate={reduceMotion ? {} : { opacity: 1, y: 0 }}
                              transition={{ delay: 0.15 + index * 0.08, duration: 0.45 }}
                              className="rounded-[1.45rem] border border-white/8 bg-slate-950/60 p-4"
                            >
                              <p className="text-[11px] font-semibold tracking-[0.2em] text-slate-500 uppercase">{item.title}</p>
                              <p className={`mt-3 text-sm font-medium ${item.tone}`}>{item.value}</p>
                            </motion.div>
                          ))}
                        </div>
                        <div className="rounded-[1.75rem] border border-white/8 bg-slate-950/60 p-5">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-xs font-semibold tracking-[0.22em] text-slate-500 uppercase">Priority queue</p>
                              <h3 className="mt-2 text-lg font-semibold text-slate-50">Ship these first</h3>
                            </div>
                            <Zap className="h-5 w-5 text-cyan-200" />
                          </div>
                          <div className="mt-5 space-y-3">
                            {[
                              "Deploy a report-only CSP baseline",
                              "Add HSTS after redirect validation",
                              "Tighten SameSite on session cookies",
                            ].map((item, index) => (
                              <motion.div
                                key={item}
                                initial={reduceMotion ? false : { opacity: 0, x: -12 }}
                                animate={reduceMotion ? {} : { opacity: 1, x: 0 }}
                                transition={{ delay: 0.25 + index * 0.1, duration: 0.4 }}
                                className="flex items-center justify-between rounded-2xl border border-white/8 bg-white/4 px-4 py-3"
                              >
                                <div className="flex items-center gap-3">
                                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-cyan-400/16 bg-cyan-400/10 text-xs font-semibold text-cyan-100">
                                    0{index + 1}
                                  </span>
                                  <span className="text-sm text-slate-200">{item}</span>
                                </div>
                                <ChevronRight className="h-4 w-4 text-slate-500" />
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <motion.div
                  animate={reduceMotion ? {} : { y: [0, -10, 0] }}
                  transition={{ duration: 4.5, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
                  className="absolute -top-5 right-6 rounded-2xl border border-cyan-400/18 bg-cyan-400/12 px-4 py-3 shadow-[0_0_35px_rgba(34,211,238,0.18)]"
                >
                  <p className="text-[11px] tracking-[0.22em] text-cyan-100 uppercase">Safe review</p>
                  <p className="mt-1 text-sm text-slate-200">No probing. No exploits.</p>
                </motion.div>
              </motion.div>
            </AnimatedSection>
          </div>
        </section>

        <section id="features" className="px-6 py-20 sm:px-10 lg:py-24">
          <div className="mx-auto max-w-7xl">
            <AnimatedSection>
              <SectionHeading
                eyebrow="Features"
                title="Built like a polished review workspace"
                description="The product focuses on fast posture visibility, safe collection, and reports that teams will actually use."
              />
            </AnimatedSection>
            <div className="mt-10 grid gap-5 lg:grid-cols-3">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <AnimatedSection key={feature.title} delay={index * 0.06}>
                    <motion.div whileHover={{ y: -6 }} transition={{ duration: 0.22 }}>
                      <Card className="h-full rounded-[1.75rem]">
                        <CardContent className="p-6">
                          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/16 bg-cyan-400/10 text-cyan-100">
                            <Icon className="h-5 w-5" />
                          </div>
                          <h3 className="mt-5 text-xl font-semibold text-slate-50">{feature.title}</h3>
                          <p className="mt-3 text-sm leading-7 text-slate-400">{feature.description}</p>
                        </CardContent>
                      </Card>
                    </motion.div>
                  </AnimatedSection>
                );
              })}
            </div>
          </div>
        </section>

        <section id="flow" className="px-6 py-20 sm:px-10 lg:py-24">
          <div className="mx-auto max-w-7xl">
            <AnimatedSection>
              <SectionHeading
                eyebrow="Flow"
                title="Three steps, not a wall of scanner noise"
                description="Run the review, read the score, ship the fixes. Securejung stays focused on what a browser can see and what a team should do next."
              />
            </AnimatedSection>
            <div className="relative mt-10 grid gap-5 lg:grid-cols-3">
              <div className="absolute top-8 left-0 hidden h-px w-full bg-gradient-to-r from-cyan-400/0 via-cyan-400/35 to-cyan-400/0 lg:block" />
              {workflow.map((item, index) => (
                <AnimatedSection key={item.step} delay={index * 0.08}>
                  <Card className="relative rounded-[1.75rem]">
                    <CardContent className="p-6">
                      <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/16 bg-cyan-400/10 text-sm font-semibold text-cyan-100">
                        {item.step}
                      </div>
                      <h3 className="mt-5 text-2xl font-semibold text-slate-50">{item.title}</h3>
                      <p className="mt-3 text-sm leading-7 text-slate-400">{item.description}</p>
                    </CardContent>
                  </Card>
                </AnimatedSection>
              ))}
            </div>
          </div>
        </section>

        <section id="trust" className="px-6 py-20 sm:px-10 lg:py-24">
          <div className="mx-auto max-w-7xl">
            <AnimatedSection>
              <Card className="overflow-hidden rounded-[2rem] border border-white/10">
                <CardContent className="grid gap-8 p-7 sm:p-10 lg:grid-cols-[0.95fr_1.05fr] lg:p-12">
                  <div>
                    <Badge variant="secondary">Trust & Safety</Badge>
                    <h2 className="mt-5 text-4xl font-semibold text-slate-50">Defensive guidance with a hard boundary</h2>
                    <p className="mt-4 max-w-2xl text-base leading-8 text-slate-400">
                      Securejung is intentionally constrained. It reviews what a browser can legitimately see, then converts that into a credible hardening plan.
                    </p>
                    <div className="mt-6 flex items-center gap-3 text-sm text-cyan-100">
                      <Lock className="h-5 w-5" />
                      Workspace-ready access control with Supabase RLS
                    </div>
                    <div className="mt-8 grid gap-3 sm:grid-cols-2">
                      {testimonials.map((item) => (
                        <div key={item.author} className="rounded-[1.45rem] border border-white/8 bg-white/4 p-4">
                          <p className="text-sm leading-7 text-slate-200">“{item.quote}”</p>
                          <p className="mt-3 text-xs tracking-[0.18em] text-slate-500 uppercase">{item.author}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {trustPairs.map((group) => (
                      <div key={group.title} className="rounded-[1.6rem] border border-white/8 bg-white/4 p-5">
                        <p className="text-xs font-semibold tracking-[0.2em] text-slate-500 uppercase">{group.title}</p>
                        <div className="mt-4 grid gap-3">
                          {group.items.map((item) => (
                            <div key={item} className="flex items-center gap-3 rounded-2xl border border-white/8 bg-slate-950/40 px-4 py-3 text-sm text-slate-300">
                              <CheckCircle2 className="h-4 w-4 text-cyan-200" />
                              {item}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </AnimatedSection>
          </div>
        </section>

        <section id="faq" className="px-6 py-20 sm:px-10 lg:py-20">
          <div className="mx-auto max-w-7xl">
            <AnimatedSection>
              <SectionHeading
                eyebrow="FAQ"
                title="Short answers before rollout"
                description="The product is narrow on purpose: fast passive reviews, clear outputs, and no offensive behavior."
              />
            </AnimatedSection>
            <div className="mt-10 grid gap-4 lg:grid-cols-3">
              {faqs.map((item, index) => (
                <AnimatedSection key={item.question} delay={index * 0.06}>
                  <Card className="h-full rounded-[1.75rem]">
                    <CardHeader>
                      <CardTitle className="text-lg">{item.question}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm leading-7 text-slate-400">{item.answer}</p>
                    </CardContent>
                  </Card>
                </AnimatedSection>
              ))}
            </div>
          </div>
        </section>

        <section className="px-6 pb-20 pt-8 sm:px-10 sm:pb-24">
          <div className="mx-auto max-w-7xl">
            <AnimatedSection>
              <Card className="overflow-hidden rounded-[2rem] border border-cyan-400/16 bg-cyan-400/7">
                <CardContent className="flex flex-col items-start justify-between gap-6 p-7 sm:p-10 lg:flex-row lg:items-center lg:p-12">
                  <div>
                    <Badge variant="secondary">Ready For Demo</Badge>
                    <h2 className="mt-5 text-4xl font-semibold text-slate-50">Open the workspace and run a real passive review.</h2>
                    <p className="mt-4 max-w-2xl text-base leading-8 text-slate-400">
                      Scan public websites, compare history, export reports, and keep the security story clear for both engineering and leadership.
                    </p>
                  </div>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <Button asChild size="lg">
                      <Link href={isAuthenticated ? "/scan" : "/signup"}>
                        {isAuthenticated ? "Run New Scan" : "Create Account"}
                      </Link>
                    </Button>
                    <Button asChild size="lg" variant="outline">
                      <Link href="/dashboard">View Dashboard</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </AnimatedSection>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/6 px-6 py-8 sm:px-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
            <Logo className="text-xs tracking-[0.18em]" />
            <p>Passive website security reviews with a strict defensive boundary.</p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link href="/privacy" className="hover:text-slate-200">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-slate-200">
              Terms of Service
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
