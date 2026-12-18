"use client";



import { memo } from "react";

import { motion, AnimatePresence } from "framer-motion";

import { Bot, FileText, MessageSquare, Users, X } from "lucide-react";



import { MeetingChat } from "@/components/meeting/collaboration/chat/meeting-chat";

import { ActivityFeed } from "@/components/meeting/collaboration/activity/activity-feed";

import { HostControls, RaiseHandQueue } from "@/components/meeting/collaboration/moderation/host-controls";

import { MeetingParticipants } from "@/components/meeting/collaboration/participants/participant-card";

import { WaitingRoomPanel } from "@/components/meeting/collaboration/waiting-room/waiting-room-panel";
import { AISidebar } from "@/components/ai";
import { Button } from "@/components/ui/button";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { useParticipantsPanel, useParticipantSearch } from "@/hooks/meeting/collaboration";

import { useChatStore } from "@/stores/chat.store";

import { useParticipantGridStore } from "@/stores/participant-grid.store";

import { useReactionStore } from "@/stores/reaction.store";

import { useMeetingRoomStore } from "@/stores/meeting-room.store";

import { featureFlags } from "@/config/features";
import { cn } from "@/lib/utils";

import type { SidebarTab } from "@/types/collaboration.types";



const ALL_SIDEBAR_TABS: { id: SidebarTab; label: string; icon: typeof Users }[] = [

  { id: "participants", label: "People", icon: Users },

  { id: "chat", label: "Chat", icon: MessageSquare },

  { id: "activity", label: "Activity", icon: FileText },

  { id: "files", label: "Files", icon: FileText },

  { id: "ai", label: "AI", icon: Bot },

];

function getMeetingSidebarTabs() {
  return ALL_SIDEBAR_TABS.filter((tab) => tab.id !== "ai" || featureFlags.ai);
}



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

  const chatUnread = useChatStore((s) => s.unreadCount);

  const raisedHands = useReactionStore((s) => s.raisedHands);
  const meetingId = useMeetingRoomStore((s) => s.meetingId);
  const sidebarTabs = getMeetingSidebarTabs();



  return (

    <AnimatePresence>

      {open && (

        <>

          <motion.button

            type="button"

            initial={{ opacity: 0 }}

            animate={{ opacity: 1 }}

            exit={{ opacity: 0 }}

            className="fixed inset-0 z-30 bg-background/40 backdrop-blur-sm lg:hidden"

            aria-label="Close sidebar"

            onClick={() => setOpen(false)}

          />

          <motion.aside

            initial={{ x: "100%", opacity: 0.8 }}

            animate={{ x: 0, opacity: 1 }}

            exit={{ x: "100%", opacity: 0.8 }}

            transition={{ type: "spring", damping: 28, stiffness: 320 }}

            className={cn(
              "meeting-panel meeting-chrome fixed right-0 top-0 z-40 lg:relative",
              className,
            )}
            aria-label="Meeting sidebar"
          >
            <div className="meeting-panel-header">
              <span className="meeting-panel-title text-white">Meeting panel</span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-[8px] text-white/60 hover:bg-white/10 hover:text-white"
                onClick={() => setOpen(false)}
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <Tabs
              value={activeTab}
              onValueChange={(v) => setSidebarTab(v as SidebarTab)}
              className="flex flex-1 flex-col overflow-hidden"
            >
              <TabsList className="meeting-tabs h-auto">
                {sidebarTabs.map(({ id, label, icon: Icon }) => (
                  <TabsTrigger
                    key={id}
                    value={id}
                    className="meeting-tab relative data-[state=active]:shadow-none"
                    disabled={id === "files"}
                  >
                    <Icon className="mr-1 h-3 w-3" />
                    {label}
                    {id === "chat" && chatUnread > 0 && (
                      <span className="ml-1 rounded-[6px] bg-[hsl(var(--near-brand))] px-1 text-[9px] font-medium text-[#171717]">
                        {chatUnread}
                      </span>
                    )}
                  </TabsTrigger>
                ))}
              </TabsList>

              <TabsContent value="participants" className="flex min-h-0 flex-1 flex-col overflow-hidden">

                <HostControls />

                <WaitingRoomPanel />

                <RaiseHandQueue queue={raisedHands} />

                <MeetingParticipants

                  participants={participants}

                  searchQuery={participantSearch}

                  onSearchChange={setSearchQuery}

                />

              </TabsContent>

              <TabsContent value="chat" className="flex min-h-0 flex-1 flex-col overflow-hidden">

                <MeetingChat />

              </TabsContent>

              <TabsContent value="activity" className="flex min-h-0 flex-1 flex-col overflow-hidden">

                <ActivityFeed />

              </TabsContent>

              <TabsContent value="files" className="flex-1 overflow-auto p-4">

                <p className="text-sm text-muted-foreground">Files — Step 11D</p>

              </TabsContent>

              {featureFlags.ai && (
              <TabsContent value="ai" className="flex min-h-0 flex-1 flex-col overflow-hidden">
                {meetingId ? (
                  <AISidebar meetingId={meetingId} />
                ) : (
                  <p className="p-4 text-sm text-muted-foreground">Join a meeting to use AI.</p>
                )}
              </TabsContent>
              )}

            </Tabs>

          </motion.aside>

        </>

      )}

    </AnimatePresence>

  );

});

