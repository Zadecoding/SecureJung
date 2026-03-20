import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionHref,
  actionLabel,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <Card>
      <CardContent className="flex flex-col items-start gap-6 p-8">
        <div className="rounded-3xl border border-cyan-400/15 bg-cyan-400/10 p-4 text-cyan-100">
          <Icon className="h-7 w-7" />
        </div>
        <div>
          <h3 className="text-xl font-semibold text-slate-50">{title}</h3>
          <p className="mt-3 max-w-xl text-sm leading-7 text-slate-400">{description}</p>
        </div>
        {actionHref && actionLabel ? (
          <Button asChild>
            <a href={actionHref}>{actionLabel}</a>
          </Button>
        ) : null}
      </CardContent>
    </Card>
  );
}

