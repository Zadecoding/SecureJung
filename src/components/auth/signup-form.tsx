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

export function SignupForm({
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
    if (state.success) toast.success(state.success);
    if (message) toast.info(message);
  }, [message, state.error, state.success]);

  return (
    <div className="space-y-6">
      <form action={formAction} className="space-y-4">
        <input type="hidden" name="redirectTo" value={redirectTo || "/dashboard"} />
        <div className="space-y-2">
          <Label htmlFor="fullName">Full name</Label>
          <Input id="fullName" name="fullName" placeholder="Alex Morgan" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Work email</Label>
          <Input id="email" name="email" type="email" placeholder="you@company.com" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" placeholder="At least 8 characters" required />
        </div>
        {state.success ? <p className="text-sm text-emerald-300">{state.success}</p> : null}
        <SubmitButton>Create Account</SubmitButton>
      </form>
      <form action={googleAction}>
        <input type="hidden" name="redirectTo" value={redirectTo || "/dashboard"} />
        <GoogleButton />
      </form>
      <p className="text-sm text-slate-400">
        Already have an account? {" "}
        <Link href="/login" className="text-cyan-200 hover:text-cyan-100">
          Sign in
        </Link>
      </p>
    </div>
  );
}

