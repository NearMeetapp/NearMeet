import { AutomationBuilderPlaceholder, CopilotNav, WorkflowDashboard } from "@/components/copilot";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";

export default function CopilotWorkflowsPage() {
  return (
    <div className="page-container space-y-6 py-6 md:py-8">
      <DashboardHeader
        title="Workflow Automation"
        description="Automate post-meeting tasks and notifications"
      />
      <CopilotNav />
      <WorkflowDashboard />
      <AutomationBuilderPlaceholder />
    </div>
  );
}
