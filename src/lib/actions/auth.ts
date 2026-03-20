"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { ensureUserProfile } from "@/lib/data/viewer";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { absoluteUrl, safeRedirectPath } from "@/lib/utils";

export interface ActionState {
  error?: string;
  success?: string;
}

const signInSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

const signUpSchema = signInSchema.extend({
  fullName: z.string().min(2, "Enter your full name."),
});

const resetSchema = z.object({
  email: z.string().email("Enter a valid email address."),
});

const updatePasswordSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string().min(8, "Confirm your password."),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export async function signInAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  if (!isSupabaseConfigured) {
    return {
      error:
        "Supabase is not configured yet. Add the environment variables from .env.example to enable authentication.",
    };
  }

  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message };
  }

  const redirectTo = safeRedirectPath(
    formData.get("redirectTo") as string | null,
    "/dashboard",
  );
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error || !data.user) {
    return { error: error?.message || "Unable to sign in." };
  }

  await ensureUserProfile({
    id: data.user.id,
    email: data.user.email,
    user_metadata: data.user.user_metadata,
  });

  redirect(redirectTo);
}

export async function signUpAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  if (!isSupabaseConfigured) {
    return {
      error:
        "Supabase is not configured yet. Add the environment variables from .env.example to enable authentication.",
    };
  }

  const parsed = signUpSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message };
  }

  const redirectTo = safeRedirectPath(
    formData.get("redirectTo") as string | null,
    "/dashboard",
  );
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: absoluteUrl(
        `/auth/callback?next=${encodeURIComponent(redirectTo)}`,
      ),
      data: {
        full_name: parsed.data.fullName,
      },
    },
  });

  if (error) {
    return { error: error.message };
  }

  if (data.user && data.session) {
    await ensureUserProfile({
      id: data.user.id,
      email: data.user.email,
      user_metadata: data.user.user_metadata,
    });
    redirect(redirectTo);
  }

  return {
    success:
      "Account created. Check your email to confirm the account, then return to sign in.",
  };
}

export async function signInWithGoogleAction(formData: FormData) {
  if (!isSupabaseConfigured) {
    redirect("/login?setup=missing");
  }

  const redirectTo = safeRedirectPath(
    formData.get("redirectTo") as string | null,
    "/dashboard",
  );
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: absoluteUrl(`/auth/callback?next=${encodeURIComponent(redirectTo)}`),
    },
  });

  if (error || !data.url) {
    redirect("/login?error=oauth");
  }

  redirect(data.url);
}

export async function requestPasswordResetAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  if (!isSupabaseConfigured) {
    return {
      error:
        "Supabase is not configured yet. Add the environment variables from .env.example to enable authentication.",
    };
  }

  const parsed = resetSchema.safeParse({
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: absoluteUrl("/auth/callback?next=/update-password"),
  });

  if (error) {
    return { error: error.message };
  }

  return {
    success:
      "Password reset email sent. Use the secure link in your inbox to choose a new password.",
  };
}

export async function updatePasswordAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  if (!isSupabaseConfigured) {
    return {
      error:
        "Supabase is not configured yet. Add the environment variables from .env.example to enable authentication.",
    };
  }

  const parsed = updatePasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return { error: error.message };
  }

  return {
    success: "Password updated. You can now continue to the dashboard.",
  };
}

export async function signOutAction() {
  if (isSupabaseConfigured) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }

  redirect("/");
}

