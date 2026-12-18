"use client";

import { memo } from "react";
import Link from "next/link";
import { ChevronRight, Users } from "lucide-react";

import {
  ConnectionIndicator,
  LiveIndicator,
  MeetingStatusBadge,
} from "@/components/meeting/status/connection-indicator";
import { MeetingClock, MeetingDuration } from "@/components/meeting/status/meeting-duration";
import { ExperienceRecordingIndicator } from "@/components/meeting/experience/recording/recording-banner";
import { useMeetingRoomStore } from "@/stores/meeting-room.store";
import { cn } from "@/lib/utils";

export const MeetingTitle = memo(function MeetingTitle({ className }: { className?: string }) {
  const title = useMeetingRoomStore((s) => s.meetingTitle);
  return <h1 className={cn("meeting-title truncate text-white", className)}>{title}</h1>;
});

export const MeetingBreadcrumb = memo(function MeetingBreadcrumb() {
  const code = useMeetingRoomStore((s) => s.meetingCode);
  return (
    <nav aria-label="Breadcrumb" className="meeting-breadcrumb hidden items-center gap-1 md:flex">
      <Link href="/dashboard" className="transition-colors hover:text-white/70">
        Dashboard
      </Link>
      <ChevronRight className="h-3 w-3 opacity-50" aria-hidden />
      <span>Meeting</span>
      {code && (
        <>
          <ChevronRight className="h-3 w-3 opacity-50" aria-hidden />
          <span className="meeting-code">{code}</span>
        </>
      )}
    </nav>
  );
});

export interface MeetingHeaderProps {
  className?: string;
}

export const MeetingHeader = memo(function MeetingHeader({ className }: MeetingHeaderProps) {
  const visible = useMeetingRoomStore((s) => s.headerVisible);
  const code = useMeetingRoomStore((s) => s.meetingCode);
  const durationSecs = useMeetingRoomStore((s) => s.durationSecs);
  const connectionState = useMeetingRoomStore((s) => s.connectionState);
  const participantCount = useMeetingRoomStore((s) => s.participantCount);
  const isLive = useMeetingRoomStore((s) => s.isLive);
  const isLocked = useMeetingRoomStore((s) => s.isLocked);
  const meetingStatus = useMeetingRoomStore((s) => s.meetingStatus);

  if (!visible) return null;

  return (
    <header className={cn("meeting-header meeting-chrome", className)}>
      <div className="min-w-0 flex-1">
        <MeetingBreadcrumb />
        <MeetingTitle className="mt-0.5" />
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          {code && <span className="meeting-code md:hidden">{code}</span>}
          <MeetingStatusBadge status={meetingStatus} locked={isLocked} />
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-2.5">
        <MeetingDuration seconds={durationSecs} className="hidden text-[13px] text-white/45 sm:inline" />
        <MeetingClock className="hidden text-[13px] text-white/45 lg:inline" />
        <ConnectionIndicator state={connectionState} />
        {isLive && <LiveIndicator />}
        <ExperienceRecordingIndicator />
        <span className="meeting-status-pill meeting-status-muted inline-flex items-center gap-1">
          <Users className="h-3.5 w-3.5" aria-hidden />
          {participantCount}
        </span>
      </div>
    </header>
  );
});
