"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center px-6 py-10 sm:px-10">
      <Card className="max-w-2xl rounded-[2rem]">
        <CardContent className="space-y-6 p-8 text-center sm:p-10">
          <p className="text-xs font-semibold tracking-[0.24em] text-rose-300 uppercase">Unexpected error</p>
          <h1 className="text-3xl font-semibold text-slate-50">The workspace hit a runtime error.</h1>
          <p className="text-sm leading-7 text-slate-400">{error.message || "Something went wrong while rendering Securejung."}</p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Button onClick={reset}>Retry</Button>
            <Button asChild variant="outline">
              <Link href="/">Back to home</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

