import { Shield, Sparkles } from "lucide-react";
import type { ReactNode } from "react";

import { Logo } from "@/components/shared/logo";
import { Badge } from "@/components/ui/badge";

export function AuthShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="relative min-h-screen overflow-hidden px-6 py-10 sm:px-10 lg:px-14">
      <div className="cyber-orb top-12 left-10 h-60 w-60 bg-cyan-400/20" />
      <div className="cyber-orb right-0 bottom-0 h-80 w-80 bg-violet-500/18" />
      <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-7xl items-center gap-8 lg:grid-cols-[1.08fr_0.92fr]">
        <section className="relative hidden overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/40 p-10 shadow-2xl lg:block">
          <div className="data-grid absolute inset-0" />
          <div className="relative z-10 flex h-full flex-col justify-between">
            <div>
              <Logo />
              <Badge variant="secondary" className="mt-10">Passive-Only Security Reviews</Badge>
              <h1 className="mt-6 max-w-xl text-5xl font-semibold leading-tight text-slate-50">
                Safer web posture, explained in plain language.
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-400">
                Securejung converts public website security signals into prioritized hardening guidance without intrusive scanning or exploit behavior.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="glass-panel rounded-[1.75rem] p-6">
                <Sparkles className="h-5 w-5 text-cyan-200" />
                <p className="mt-4 text-sm font-medium text-slate-100">Actionable recommendations</p>
                <p className="mt-2 text-sm leading-7 text-slate-400">
                  Every result is translated into impact, remediation, and example snippets.
                </p>
              </div>
              <div className="glass-panel rounded-[1.75rem] p-6">
                <Shield className="h-5 w-5 text-cyan-200" />
                <p className="mt-4 text-sm font-medium text-slate-100">Trust-first review model</p>
                <p className="mt-2 text-sm leading-7 text-slate-400">
                  Header checks, HTTPS posture, metadata hygiene, cookie hints, and public discovery signals only.
                </p>
              </div>
            </div>
          </div>
        </section>
        <section className="glass-panel relative rounded-[2rem] border border-white/10 p-6 sm:p-8 lg:p-10">
          <Logo className="lg:hidden" />
          <div className="mt-10 lg:mt-0">
            <h2 className="text-3xl font-semibold tracking-tight text-slate-50">{title}</h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-400">{description}</p>
          </div>
          <div className="mt-8">{children}</div>
        </section>
      </div>
    </div>
  );
}

