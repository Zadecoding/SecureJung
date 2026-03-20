import Link from "next/link";
import { ChevronLeft, FileText, ShieldCheck } from "lucide-react";

import { Logo } from "@/components/shared/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface LegalSection {
  title: string;
  paragraphs: readonly string[];
  items?: readonly string[];
}

export function LegalPage({
  eyebrow,
  title,
  description,
  effectiveDate,
  sections,
}: {
  eyebrow: string;
  title: string;
  description: string;
  effectiveDate: string;
  sections: readonly LegalSection[];
}) {
  return (
    <div className="relative min-h-screen overflow-hidden px-6 py-10 sm:px-10 lg:px-14">
      <div className="cyber-orb top-0 left-0 h-72 w-72 bg-cyan-400/22" />
      <div className="cyber-orb right-0 bottom-0 h-96 w-96 bg-violet-500/16" />

      <div className="mx-auto max-w-6xl">
        <header className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <Logo />
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="ghost">
              <Link href="/">
                <ChevronLeft className="h-4 w-4" />
                Back Home
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/signup">Create Account</Link>
            </Button>
          </div>
        </header>

        <main className="mt-10">
          <Card className="overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/45">
            <CardContent className="p-7 sm:p-10 lg:p-12">
              <div className="flex flex-wrap items-center gap-3">
                <Badge variant="secondary">{eyebrow}</Badge>
                <Badge variant="secondary" className="gap-2">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Effective {effectiveDate}
                </Badge>
              </div>

              <div className="mt-6 max-w-3xl">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-3xl border border-cyan-400/18 bg-cyan-400/10 text-cyan-100">
                  <FileText className="h-7 w-7" />
                </div>
                <h1 className="mt-6 text-4xl font-semibold tracking-tight text-slate-50 sm:text-5xl">
                  {title}
                </h1>
                <p className="mt-5 text-base leading-8 text-slate-400 sm:text-lg">
                  {description}
                </p>
              </div>

              <div className="mt-10 grid gap-5">
                {sections.map((section) => (
                  <section
                    key={section.title}
                    className="rounded-[1.6rem] border border-white/8 bg-white/4 p-6 sm:p-7"
                  >
                    <h2 className="text-2xl font-semibold text-slate-50">
                      {section.title}
                    </h2>
                    <div className="mt-4 space-y-4 text-sm leading-7 text-slate-300 sm:text-base">
                      {section.paragraphs.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                    </div>
                    {section.items?.length ? (
                      <ul className="mt-5 grid gap-3 text-sm leading-7 text-slate-300 sm:text-base">
                        {section.items.map((item) => (
                          <li
                            key={item}
                            className="rounded-2xl border border-white/8 bg-slate-950/40 px-4 py-3"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </section>
                ))}
              </div>

              <div className="mt-10 flex flex-col gap-3 border-t border-white/8 pt-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
                <p>Securejung provides passive, defensive website security reviews only.</p>
                <div className="flex flex-wrap gap-4">
                  <Link href="/privacy" className="hover:text-slate-200">
                    Privacy Policy
                  </Link>
                  <Link href="/terms" className="hover:text-slate-200">
                    Terms of Service
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
