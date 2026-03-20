import Link from "next/link";
import { ShieldCheck } from "lucide-react";

import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex items-center gap-3 text-sm font-semibold tracking-[0.24em] text-slate-50 uppercase",
        className,
      )}
    >
      <span className="relative inline-flex h-10 w-10 items-center justify-center overflow-hidden rounded-2xl border border-cyan-400/30 bg-cyan-400/10 shadow-[0_0_35px_rgba(34,211,238,0.28)]">
        <span className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(6,182,212,0.45),_transparent_58%)]" />
        <ShieldCheck className="relative h-5 w-5 text-cyan-200" />
      </span>
      <span>Securejung</span>
    </Link>
  );
}

