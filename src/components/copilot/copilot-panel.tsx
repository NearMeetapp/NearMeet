"use client";

import { CopilotChatWindow } from "@/components/copilot/copilot-chat-window";
import { CopilotNav } from "@/components/copilot/copilot-nav";
import { ConversationHistory } from "@/components/copilot/conversation-history";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";

export function CopilotPanel() {
  return (
    <div className="page-container space-y-6 py-6 md:py-8">
      <DashboardHeader
        title="AI Copilot"
        description="Your intelligent coworker with organizational memory"
      />
      <CopilotNav />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <CopilotChatWindow />
        </div>
        <div>
          <ConversationHistory />
        </div>
      </div>
    </div>
  );
}
