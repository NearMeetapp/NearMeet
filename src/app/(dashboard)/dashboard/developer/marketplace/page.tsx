import { MarketplaceGrid } from "@/components/developer";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";

export default function DeveloperMarketplacePage() {
  return (
    <div className="space-y-6">
      <DashboardHeader title="Marketplace" description="Plugins and extensions for NearMeet" />
      <MarketplaceGrid />
    </div>
  );
}
