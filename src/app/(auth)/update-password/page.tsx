import { AuthShell } from "@/components/auth/auth-shell";
import { UpdatePasswordForm } from "@/components/auth/update-password-form";
import { updatePasswordAction } from "@/lib/actions/auth";

export default function UpdatePasswordPage() {
  return (
    <AuthShell
      title="Choose a new password"
      description="Use a strong, unique password for your Securejung workspace, then continue to the dashboard."
    >
      <UpdatePasswordForm action={updatePasswordAction} />
    </AuthShell>
  );
}

