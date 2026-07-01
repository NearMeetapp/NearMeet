import { ApiKeyManager } from "@/components/developer";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";

export default function DeveloperApiKeysPage() {
  return (
    <div className="space-y-6">
      <DashboardHeader title="API Keys" description="Personal and organization public API keys" />
      <ApiKeyManager />
    </div>
  );
}
