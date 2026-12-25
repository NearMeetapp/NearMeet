"use client";

import { memo } from "react";
import { Users } from "lucide-react";

import { ConnectionIndicator } from "@/components/meeting/status/connection-indicator";
import { MeetingClock } from "@/components/meeting/status/meeting-duration";
import { ExperienceRecordingIndicator } from "@/components/meeting/experience/recording/recording-banner";
import { useMeetingRoomStore } from "@/stores/meeting-room.store";
import { cn } from "@/lib/utils";

export const MeetingTitle = memo(function MeetingTitle({ className }: { className?: string }) {
  const title = useMeetingRoomStore((s) => s.meetingTitle);
  return <h1 className={cn("truncate text-sm font-medium text-[#e8eaed]", className)}>{title}</h1>;
});

export const MeetingBreadcrumb = memo(function MeetingBreadcrumb() {
  return null;
});

export interface MeetingHeaderProps {
  className?: string;
}

export const MeetingHeader = memo(function MeetingHeader({ className }: MeetingHeaderProps) {
  const visible = useMeetingRoomStore((s) => s.headerVisible);
  const code = useMeetingRoomStore((s) => s.meetingCode);
  const connectionState = useMeetingRoomStore((s) => s.connectionState);
  const participantCount = useMeetingRoomStore((s) => s.participantCount);

  if (!visible) return null;

  return (
    <header className={cn("meeting-header meeting-chrome", className)}>
      <div className="flex min-w-0 items-center gap-2 text-sm text-[#e8eaed]">
        <MeetingClock className="text-sm text-[#e8eaed]" />
        {code && (
          <>
            <span className="text-[#9aa0a6]" aria-hidden>
              |
            </span>
            <span className="truncate font-medium tracking-wide">{code}</span>
          </>
        )}
        {connectionState !== "connected" && <ConnectionIndicator state={connectionState} />}
        <ExperienceRecordingIndicator />
      </div>
      <div className="flex items-center gap-2 text-[#e8eaed]">
        <span
          className="inline-flex items-center gap-1.5 text-sm"
          aria-label={`${participantCount} in the call`}
        >
          <Users className="h-4 w-4" aria-hidden />
          {participantCount}
        </span>
      </div>
    </header>
  );
});
