import { DashboardOverview } from "@/components/dashboard/dashboard-overview";
import { getDashboardData } from "@/lib/data/scans";
import { requireViewerContext } from "@/lib/data/viewer";

export default async function DashboardPage() {
  const viewer = await requireViewerContext();
  const data = await getDashboardData(viewer);

  return <DashboardOverview data={data} />;
}

