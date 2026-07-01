import { ConversationHistory, CopilotNav } from "@/components/copilot";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";

export default function CopilotHistoryPage() {
  return (
    <div className="page-container space-y-6 py-6 md:py-8">
      <DashboardHeader
        title="Conversation History"
        description="Pinned and recent Copilot conversations"
      />
      <CopilotNav />
      <ConversationHistory />
    </div>
  );
}
