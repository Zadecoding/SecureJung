"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, LayoutDashboard, ScanLine } from "lucide-react";

import { cn } from "@/lib/utils";

const items = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/scan", label: "New Scan", icon: ScanLine },
  { href: "/compare", label: "Compare", icon: BarChart3 },
];

export function AppNav({ compact = false }: { compact?: boolean }) {
  const pathname = usePathname();

  return (
    <nav
      className={cn(
        compact ? "soft-scroll flex gap-2 overflow-x-auto pb-1" : "grid gap-2",
      )}
    >
      {items.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium whitespace-nowrap transition-all",
              compact && "shrink-0",
              active
                ? "bg-cyan-400 text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.24)]"
                : "text-slate-400 hover:bg-white/6 hover:text-slate-100",
            )}
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}