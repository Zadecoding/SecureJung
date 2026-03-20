import { createBrowserClient } from "@supabase/ssr";

import { appEnv, assertSupabaseConfigured } from "@/lib/env";
import type { Database } from "@/types/database";

let browserClient: ReturnType<typeof createBrowserClient<Database>> | null = null;

export function createSupabaseBrowserClient() {
  assertSupabaseConfigured();

  if (!browserClient) {
    browserClient = createBrowserClient<Database>(
      appEnv.supabaseUrl,
      appEnv.supabaseAnonKey,
    );
  }

  return browserClient;
}

