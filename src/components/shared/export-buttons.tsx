"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Download, Shield } from "lucide-react";

import { saveReportSnapshotAction } from "@/lib/actions/scan";
import { exportScanToCsv, exportScanToPdf } from "@/lib/export";
import type { ScanReport } from "@/types/security";
import { Button } from "@/components/ui/button";

export function ExportButtons({
  report,
  allowVaultSave,
}: {
  report: ScanReport;
  allowVaultSave: boolean;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex flex-wrap gap-3">
      <Button variant="outline" onClick={() => exportScanToCsv(report)}>
        <Download className="h-4 w-4" />
        Export CSV
      </Button>
      <Button
        variant="outline"
        onClick={() => {
          void exportScanToPdf(report);
        }}
      >
        <Download className="h-4 w-4" />
        Export PDF
      </Button>
      {allowVaultSave ? (
        <Button
          variant="glass"
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              const result = await saveReportSnapshotAction(report.id);
              if (result.success) {
                toast.success(result.message);
                return;
              }
              toast.error(result.message);
            })
          }
        >
          <Shield className="h-4 w-4" />
          {isPending ? "Saving..." : "Save To Vault"}
        </Button>
      ) : null}
    </div>
  );
}

