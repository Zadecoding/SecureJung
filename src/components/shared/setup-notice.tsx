import { AlertTriangle, Wrench } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function SetupNotice({ title, description }: { title: string; description: string }) {
  return (
    <Card className="rounded-[1.75rem] border-amber-400/20 bg-amber-400/6">
      <CardHeader className="flex-row items-start gap-4 space-y-0">
        <div className="rounded-2xl border border-amber-300/20 bg-amber-300/10 p-3 text-amber-100">
          <Wrench className="h-5 w-5" />
        </div>
        <div>
          <CardTitle className="text-xl">{title}</CardTitle>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-300">{description}</p>
        </div>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-3">
        <div className="inline-flex items-center gap-2 text-sm text-amber-100/80">
          <AlertTriangle className="h-4 w-4" />
          Demo mode remains available without Supabase.
        </div>
      </CardContent>
    </Card>
  );
}

