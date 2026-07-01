import { CopilotNav, KnowledgeExplorer, KnowledgeTimeline, MemoryBrowser } from "@/components/copilot";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";

export default function CopilotKnowledgePage() {
  return (
    <div className="page-container space-y-6 py-6 md:py-8">
      <DashboardHeader
        title="Knowledge Explorer"
        description="Search and browse organizational memory"
      />
      <CopilotNav />
      <div className="grid gap-6 lg:grid-cols-2">
        <KnowledgeExplorer />
        <MemoryBrowser />
      </div>
      <KnowledgeTimeline />
    </div>
  );
}
