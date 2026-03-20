function parseNumberEnv(value: string | undefined, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export const appEnv = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || "",
  securityContactEmail: process.env.SECURITY_CONTACT_EMAIL || "",
  scanRateLimitWindowMs: parseNumberEnv(
    process.env.SCAN_RATE_LIMIT_WINDOW_MS,
    15 * 60 * 1000,
  ),
  scanRateLimitAuthLimit: parseNumberEnv(
    process.env.SCAN_RATE_LIMIT_AUTH_LIMIT,
    12,
  ),
  scanRateLimitDemoLimit: parseNumberEnv(
    process.env.SCAN_RATE_LIMIT_DEMO_LIMIT,
    4,
  ),
};

export const isSupabaseConfigured =
  Boolean(appEnv.supabaseUrl) && Boolean(appEnv.supabaseAnonKey);

export const isServiceRoleConfigured =
  isSupabaseConfigured && Boolean(appEnv.supabaseServiceRoleKey);

export function assertSupabaseConfigured() {
  if (!isSupabaseConfigured) {
    throw new Error(
      "Supabase environment variables are missing. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }
}

export function assertServiceRoleConfigured() {
  if (!isServiceRoleConfigured) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is required for storage uploads.",
    );
  }
}

