import { Badge } from "@/components/ui/badge";
import { severityVariants } from "@/lib/constants";
import { toTitleCase } from "@/lib/utils";
import type { ScanStatus, Severity } from "@/types/security";

export function StatusChip({ value }: { value: Severity | ScanStatus | string }) {
  const lower = value.toLowerCase();
  if (["critical", "high", "medium", "low"].includes(lower)) {
    return <Badge variant={severityVariants[lower as Severity]}>{toTitleCase(lower)}</Badge>;
  }

  if (lower === "moderate") {
    return <Badge variant="warning">Moderate</Badge>;
  }

  const variant =
    lower === "completed"
      ? "success"
      : lower === "processing"
        ? "secondary"
        : "destructive";

  return <Badge variant={variant}>{toTitleCase(lower)}</Badge>;
}

