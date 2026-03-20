import { NextResponse } from "next/server";

import { ensureUserProfile } from "@/lib/data/viewer";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { safeRedirectPath } from "@/lib/utils";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = safeRedirectPath(url.searchParams.get("next"), "/dashboard");
  const error =
    url.searchParams.get("error_description") || url.searchParams.get("error");
  const origin = url.origin;

  if (!isSupabaseConfigured) {
    return NextResponse.redirect(`${origin}/login?setup=missing`);
  }

  if (error) {
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent(error)}`,
    );
  }

  if (code) {
    const supabase = await createSupabaseServerClient();
    const { data, error: exchangeError } =
      await supabase.auth.exchangeCodeForSession(code);

    if (exchangeError) {
      return NextResponse.redirect(
        `${origin}/login?error=${encodeURIComponent(exchangeError.message)}`,
      );
    }

    if (data.user) {
      await ensureUserProfile({
        id: data.user.id,
        email: data.user.email,
        user_metadata: data.user.user_metadata,
      });
    }
  }

  return NextResponse.redirect(`${origin}${next}`);
}