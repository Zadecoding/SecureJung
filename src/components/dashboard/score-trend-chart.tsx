"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { DashboardData } from "@/types/security";

export function ScoreTrendChart({ trend }: { trend: DashboardData["trend"] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={trend}>
        <defs>
          <linearGradient id="scoreArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.48} />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="rgba(148,163,184,0.12)" vertical={false} />
        <XAxis dataKey="label" stroke="#64748b" tickLine={false} axisLine={false} />
        <YAxis domain={[0, 100]} stroke="#64748b" tickLine={false} axisLine={false} />
        <Tooltip
          contentStyle={{
            background: "rgba(8, 12, 24, 0.96)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 18,
            color: "#f8fbff",
          }}
        />
        <Area
          type="monotone"
          dataKey="score"
          stroke="#67e8f9"
          strokeWidth={3}
          fill="url(#scoreArea)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
