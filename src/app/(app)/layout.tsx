import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { ShieldCheck } from "lucide-react";

import { AppNav } from "@/components/shared/app-nav";
import { Logo } from "@/components/shared/logo";
import { UserMenu } from "@/components/shared/user-menu";
import { Badge } from "@/components/ui/badge";
import { getViewerContext } from "@/lib/data/viewer";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AppLayout({ children }: { children: ReactNode }) {
  const viewer = await getViewerContext();

  if (!viewer && isSupabaseConfigured) {
    redirect("/login");
  }

  const profile = viewer?.profile;

  return (
    <div className="min-h-screen px-4 py-4 sm:px-6 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-[1540px] gap-4 lg:grid-cols-[290px_1fr]">
        <aside className="glass-panel hidden rounded-[2rem] border border-white/10 p-6 lg:flex lg:flex-col">
          <div className="flex items-center justify-between">
            <Logo />
            <Badge variant="secondary">Passive</Badge>
          </div>
          <div className="mt-10">
            <AppNav />
          </div>
          <div className="mt-auto rounded-[1.75rem] border border-cyan-400/12 bg-cyan-400/7 p-5">
            <ShieldCheck className="h-5 w-5 text-cyan-200" />
            <p className="mt-4 text-sm font-medium text-slate-100">Safe by design</p>
            <p className="mt-2 text-sm leading-7 text-slate-400">
              Securejung reviews public signals only. No brute force, no probing, no exploit behavior.
            </p>
          </div>
        </aside>
        <div className="glass-panel flex min-h-[calc(100vh-2rem)] flex-col rounded-[2rem] border border-white/10">
          <header className="section-line flex flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-10">
            <div>
              <div className="flex items-center gap-3 lg:hidden">
                <Logo />
                <Badge variant="secondary">Passive</Badge>
              </div>
              <p className="mt-2 text-xs font-semibold tracking-[0.28em] text-slate-500 uppercase">
                Securejung Workspace
              </p>
              <h1 className="mt-2 text-2xl font-semibold text-slate-50">
                {viewer?.demoMode ? "Demo workspace" : profile?.workspaceLabel}
              </h1>
            </div>
            {profile ? (
              <UserMenu profile={profile} demoMode={viewer?.demoMode ?? false} />
            ) : null}
          </header>
          <div className="px-5 pt-4 sm:px-8 lg:hidden">
            <AppNav compact />
          </div>
          <main className="flex-1 px-5 py-6 sm:px-8 lg:px-10">{children}</main>
        </div>
      </div>
    </div>
  );
}