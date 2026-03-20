import { getViewerContext } from "@/lib/data/viewer";
import { MarketingHome } from "@/components/marketing/marketing-home";

export default async function LandingPage() {
  const viewer = await getViewerContext();
  const isAuthenticated = Boolean(viewer && !viewer.demoMode);

  return (
    <MarketingHome
      isAuthenticated={isAuthenticated}
      viewerName={isAuthenticated ? viewer?.profile.fullName || null : null}
    />
  );
}
