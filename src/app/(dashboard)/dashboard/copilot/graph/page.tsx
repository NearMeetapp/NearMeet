import { CopilotNav, EntityGraphViewer } from "@/components/copilot";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";

export default function CopilotGraphPage() {
  return (
    <div className="page-container space-y-6 py-6 md:py-8">
      <DashboardHeader
        title="Entity Graph"
        description="People, meetings, topics, and relationships"
      />
      <CopilotNav />
      <EntityGraphViewer />
    </div>
  );
}
