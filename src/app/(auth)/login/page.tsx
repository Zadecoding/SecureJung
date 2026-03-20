import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { signInAction, signInWithGoogleAction } from "@/lib/actions/auth";
import { SetupNotice } from "@/components/shared/setup-notice";
import { isSupabaseConfigured } from "@/lib/env";

export default async function LoginPage({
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
      title="Sign in to Securejung"
      description="Access your scan history, launch passive reviews, compare results, and store report snapshots."
    >
      {!isSupabaseConfigured ? (
        <div className="space-y-6">
          <SetupNotice
            title="Authentication is waiting on Supabase"
            description="Add your Supabase project URL and anon key to enable login, signup, email recovery, and saved scan history."
          />
          <LoginForm
            action={signInAction}
            googleAction={signInWithGoogleAction}
            redirectTo={params.redirectTo}
            message={message}
          />
        </div>
      ) : (
        <LoginForm
          action={signInAction}
          googleAction={signInWithGoogleAction}
          redirectTo={params.redirectTo}
          message={message}
        />
      )}
    </AuthShell>
  );
}

