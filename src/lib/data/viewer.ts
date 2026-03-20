import { redirect } from "next/navigation";

import { demoProfile } from "@/lib/mock-data";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";
import type { ViewerContext, ViewerProfile } from "@/types/security";

function buildProfileFromUser(user: {
  id: string;
  email?: string;
  user_metadata?: { full_name?: string; name?: string; avatar_url?: string };
}): ViewerProfile {
  return {
    id: user.id,
    userId: user.id,
    fullName:
      user.user_metadata?.full_name ||
      user.user_metadata?.name ||
      user.email?.split("@")[0] ||
      "Securejung User",
    avatarUrl: user.user_metadata?.avatar_url || null,
    plan: "Starter",
    createdAt: new Date().toISOString(),
    workspaceLabel: "Personal Workspace",
  };
}

export async function getViewerContext(): Promise<ViewerContext | null> {
  if (!isSupabaseConfigured) {
    return {
      profile: demoProfile,
      demoMode: true,
    };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: profileData } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  const profile = profileData as Database["public"]["Tables"]["profiles"]["Row"] | null;

  const resolvedProfile = profile
    ? {
        id: profile.id,
        userId: profile.user_id,
        fullName: profile.full_name || user.email?.split("@")[0] || "Securejung User",
        avatarUrl: profile.avatar_url,
        plan: profile.plan,
        createdAt: profile.created_at,
        workspaceLabel: profile.workspace_id ? "Team Workspace" : "Personal Workspace",
      }
    : buildProfileFromUser({
        id: user.id,
        email: user.email,
        user_metadata: user.user_metadata,
      });

  return {
    profile: resolvedProfile,
    demoMode: false,
  } satisfies ViewerContext;
}

export async function requireViewerContext() {
  const viewer = await getViewerContext();

  if (!viewer) {
    redirect("/login");
  }

  return viewer;
}

export async function ensureUserProfile(user: {
  id: string;
  email?: string;
  user_metadata?: { full_name?: string; name?: string; avatar_url?: string };
}) {
  if (!isSupabaseConfigured) {
    return demoProfile;
  }

  const supabase = await createSupabaseServerClient();
  const fallback = buildProfileFromUser(user);
  const profileInsert: Database["public"]["Tables"]["profiles"]["Insert"] = {
    user_id: user.id,
    full_name: fallback.fullName,
    avatar_url: fallback.avatarUrl,
    plan: "Starter",
  };

  const { data: profileData, error } = await supabase
    .from("profiles")
    .upsert(profileInsert, { onConflict: "user_id" })
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  const data = profileData as Database["public"]["Tables"]["profiles"]["Row"];

  return {
    id: data.id,
    userId: data.user_id,
    fullName: data.full_name || fallback.fullName,
    avatarUrl: data.avatar_url,
    plan: data.plan,
    createdAt: data.created_at,
    workspaceLabel: data.workspace_id ? "Team Workspace" : "Personal Workspace",
  } satisfies ViewerProfile;
}

