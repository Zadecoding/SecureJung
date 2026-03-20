import { ScanWorkspace } from "@/components/scan/scan-workspace";
import { requireViewerContext } from "@/lib/data/viewer";

export default async function ScanPage() {
  const viewer = await requireViewerContext();

  return <ScanWorkspace demoMode={viewer.demoMode} />;
}

