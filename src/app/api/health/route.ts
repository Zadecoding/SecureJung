import { NextResponse } from "next/server";

import { isSupabaseConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json(
    {
      status: "ok",
      timestamp: new Date().toISOString(),
      services: {
        supabaseConfigured: isSupabaseConfigured,
      },
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}