import { AuthShell } from "@/components/auth/auth-shell";
import { SignupForm } from "@/components/auth/signup-form";
import { signInWithGoogleAction, signUpAction } from "@/lib/actions/auth";
import { SetupNotice } from "@/components/shared/setup-notice";
import { isSupabaseConfigured } from "@/lib/env";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string; error?: string; setup?: string }>;
}) {
  const params = await searchParams;
  const message = params.error
    ? decodeURIComponent(params.error)
    : params.setup === "missing"
      ? "Supabase is not configured yet. You can still explore the dashboard in demo mode."
      : undefined;

  return (
    <AuthShell
      title="Create your Securejung workspace"
      description="Set up a personal security review workspace with protected scan history, bookmarks, and report storage."
    >
      <div className="space-y-6">
        {!isSupabaseConfigured ? (
          <SetupNotice
            title="Supabase setup required for account creation"
            description="Demo mode is available for the UI, but real accounts and persisted scans require a configured Supabase project."
          />
        ) : null}
        <SignupForm
          action={signUpAction}
          googleAction={signInWithGoogleAction}
          redirectTo={params.redirectTo}
          message={message}
        />
      </div>
    </AuthShell>
  );
}
