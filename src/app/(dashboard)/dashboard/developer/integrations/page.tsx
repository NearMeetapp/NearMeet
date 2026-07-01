import { IntegrationManager } from "@/components/developer";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";

export default function DeveloperIntegrationsPage() {
  return (
    <div className="space-y-6">
      <DashboardHeader title="Integrations" description="Connect external tools and services" />
      <IntegrationManager />
    </div>
  );
}
