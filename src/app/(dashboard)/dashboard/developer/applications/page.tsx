import { DashboardHeader } from "@/components/dashboard/dashboard-header";

export default function DeveloperApplicationsPage() {
  return (
    <div className="space-y-6">
      <DashboardHeader title="Applications" description="Registered developer applications" />
      <p className="text-sm text-muted-foreground">
        Create applications from the API or use OAuth apps for third-party integrations.
      </p>
    </div>
  );
}
