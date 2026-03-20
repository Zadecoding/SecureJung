import { notFound } from "next/navigation";

import { ResultsView } from "@/components/results/results-view";
import { getDashboardData, getScanReport } from "@/lib/data/scans";
import { requireViewerContext } from "@/lib/data/viewer";

export default async function ResultsPage({
  params,
}: {
  params: Promise<{ scanId: string }>;
}) {
  const viewer = await requireViewerContext();
  const { scanId } = await params;
  const report = await getScanReport(scanId, viewer);

  if (!report) {
    notFound();
  }

  const dashboard = await getDashboardData(viewer);
  const compareTarget = dashboard.scans.find((scan) => scan.id !== report.id)?.id;

  return (
    <ResultsView
      report={report}
      allowVaultSave={!viewer.demoMode}
      compareHref={compareTarget ? `/compare?left=${report.id}&right=${compareTarget}` : undefined}
    />
  );
}
