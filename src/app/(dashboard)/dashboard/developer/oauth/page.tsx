import { OAuthAppManager } from "@/components/developer";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";

export default function DeveloperOAuthPage() {
  return (
    <div className="space-y-6">
      <DashboardHeader title="OAuth Applications" description="Third-party app credentials and scopes" />
      <OAuthAppManager />
    </div>
  );
}
