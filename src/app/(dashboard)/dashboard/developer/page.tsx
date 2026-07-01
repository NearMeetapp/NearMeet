import { DeveloperOverview } from "@/components/developer";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";

export default function DeveloperPage() {
  return (
    <div className="space-y-6">
      <DashboardHeader
        title="Developer Portal"
        description="Build apps, integrations, and automations on NearMeet"
      />
      <DeveloperOverview />
    </div>
  );
}
