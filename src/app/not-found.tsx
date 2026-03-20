import Link from "next/link";
import { SearchX } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6 py-10 sm:px-10">
      <Card className="max-w-2xl rounded-[2rem]">
        <CardContent className="space-y-6 p-8 text-center sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl border border-cyan-400/18 bg-cyan-400/10 text-cyan-100">
            <SearchX className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-semibold text-slate-50">Report not found</h1>
          <p className="text-sm leading-7 text-slate-400">
            The requested page or scan report does not exist in this workspace, or you do not have access to it.
          </p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild>
              <Link href="/dashboard">Go to dashboard</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/scan">Run a scan</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

