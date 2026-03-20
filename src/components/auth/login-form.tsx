"use client";

import Link from "next/link";
import { useActionState, useEffect } from "react";
import { LoaderCircle } from "lucide-react";
import { useFormStatus } from "react-dom";
import { toast } from "sonner";

import type { ActionState } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function SubmitButton({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
      {pending ? "Working..." : children}
    </Button>
  );
}

function GoogleButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="outline" className="w-full" disabled={pending}>
      {pending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
      {pending ? "Redirecting..." : "Continue With Google"}
    </Button>
  );
}

export function LoginForm({
  action,
  googleAction,
  redirectTo,
  message,
}: {
  action: (prevState: ActionState, formData: FormData) => Promise<ActionState>;
  googleAction: (formData: FormData) => Promise<void>;
  redirectTo?: string;
  message?: string;
}) {
  const [state, formAction] = useActionState(action, {});

  useEffect(() => {
    if (state.error) toast.error(state.error);
    if (message) toast.info(message);
  }, [state.error, message]);

  return (
    <div className="space-y-6">
      <form action={formAction} className="space-y-4">
        <input type="hidden" name="redirectTo" value={redirectTo || "/dashboard"} />
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" placeholder="you@company.com" required />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link href="/reset-password" className="text-sm text-cyan-200 hover:text-cyan-100">
              Forgot password?
            </Link>
          </div>
          <Input id="password" name="password" type="password" placeholder="••••••••" required />
        </div>
        {state.success ? <p className="text-sm text-emerald-300">{state.success}</p> : null}
        <SubmitButton>Sign In</SubmitButton>
      </form>
      <form action={googleAction}>
        <input type="hidden" name="redirectTo" value={redirectTo || "/dashboard"} />
        <GoogleButton />
      </form>
      <p className="text-sm text-slate-400">
        Need an account? {" "}
        <Link href="/signup" className="text-cyan-200 hover:text-cyan-100">
          Create one
        </Link>
      </p>
    </div>
  );
}

