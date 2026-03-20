import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { requestPasswordResetAction } from "@/lib/actions/auth";

export default function ResetPasswordPage() {
  return (
    <AuthShell
      title="Reset your password"
      description="We’ll email you a secure recovery link that leads back to Securejung so you can set a new password."
    >
      <ResetPasswordForm action={requestPasswordResetAction} />
    </AuthShell>
  );
}

