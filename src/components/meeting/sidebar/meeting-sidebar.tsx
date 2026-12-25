"use client";

import { memo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

import { MeetingChat } from "@/components/meeting/collaboration/chat/meeting-chat";
import { ActivityFeed } from "@/components/meeting/collaboration/activity/activity-feed";
import { RaiseHandQueue } from "@/components/meeting/collaboration/moderation/host-controls";
import { MeetingParticipants } from "@/components/meeting/collaboration/participants/participant-card";
import { WaitingRoomPanel } from "@/components/meeting/collaboration/waiting-room/waiting-room-panel";
import { AISidebar } from "@/components/ai";
import { useParticipantsPanel, useParticipantSearch } from "@/hooks/meeting/collaboration";
import { useChatStore } from "@/stores/chat.store";
import { useParticipantGridStore } from "@/stores/participant-grid.store";
import { useReactionStore } from "@/stores/reaction.store";
import { useMeetingRoomStore } from "@/stores/meeting-room.store";
import { featureFlags } from "@/config/features";
import { cn } from "@/lib/utils";
import type { SidebarTab } from "@/types/collaboration.types";

const TITLES: Record<SidebarTab, string> = {
  participants: "People",
  chat: "In-call messages",
  activity: "Activity",
  files: "Files",
  ai: "AI",
};

export interface MeetingSidebarProps {
  className?: string;
}

export const MeetingSidebar = memo(function MeetingSidebar({ className }: MeetingSidebarProps) {
  const open = useMeetingRoomStore((s) => s.sidebarOpen);
  const setOpen = useMeetingRoomStore((s) => s.setSidebarOpen);
  const activeTab = useMeetingRoomStore((s) => s.sidebarTab);
  const setSidebarTab = useMeetingRoomStore((s) => s.setSidebarTab);
  const { participants } = useParticipantsPanel();
  const { setSearchQuery } = useParticipantSearch();
  const participantSearch = useParticipantGridStore((s) => s.searchQuery);
  const raisedHands = useReactionStore((s) => s.raisedHands);
  const meetingId = useMeetingRoomStore((s) => s.meetingId);
  const chatUnread = useChatStore((s) => s.unreadCount);

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 12, opacity: 0 }}
          transition={{ duration: 0.16 }}
          className={cn(
            "meeting-panel meeting-chrome fixed bottom-[5.75rem] right-3 z-40 max-sm:left-3 sm:bottom-[88px] sm:right-4",
            className,
          )}
          aria-label={TITLES[activeTab]}
        >
          <div className="meeting-panel-header">
            <h2 className="text-base font-medium text-[#e8eaed]">{TITLES[activeTab]}</h2>
            <button
              type="button"
              className="rounded-full p-1.5 text-[#e8eaed] hover:bg-white/10"
              onClick={() => setOpen(false)}
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex gap-1 px-3 py-2 text-xs text-[#9aa0a6]">
            {(["participants", "chat", "activity", "ai"] as SidebarTab[])
              .filter((id) => id !== "ai" || featureFlags.ai)
              .map((id) => (
                <button
                  key={id}
                  type="button"
                  className={cn(
                    "rounded-full px-2.5 py-1",
                    activeTab === id ? "bg-white/10 text-[#e8eaed]" : "hover:bg-white/5",
                  )}
                  onClick={() => setSidebarTab(id)}
                >
                  {TITLES[id]}
                  {id === "chat" && chatUnread > 0 ? ` ${chatUnread}` : ""}
                </button>
              ))}
          </div>

          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            {activeTab === "participants" && (
              <>
                <WaitingRoomPanel />
                <RaiseHandQueue queue={raisedHands} />
                <MeetingParticipants
                  participants={participants}
                  searchQuery={participantSearch}
                  onSearchChange={setSearchQuery}
                />
              </>
            )}
            {activeTab === "chat" && <MeetingChat />}
            {activeTab === "activity" && <ActivityFeed />}
            {activeTab === "files" && (
              <p className="p-4 text-sm text-[#bdc1c6]">No files in this call yet.</p>
            )}
            {activeTab === "ai" &&
              featureFlags.ai &&
              (meetingId ? (
                <AISidebar meetingId={meetingId} />
              ) : (
                <p className="p-4 text-sm text-[#bdc1c6]">Join a meeting to use AI.</p>
              ))}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
});
