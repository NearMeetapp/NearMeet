"use client";

import { Suspense } from "react";

import { MeetingShellLazy } from "@/components/meeting/shell/meeting-shell";
import { MeetingLoading } from "@/components/meeting/loading/meeting-loading";

export interface MeetingRoomClientProps {
  meetingId: string;
}

export function MeetingRoomClient({ meetingId }: MeetingRoomClientProps) {
  return (
    <Suspense fallback={<MeetingLoading stage="checking_meeting" />}>
      <MeetingShellLazy meetingIdParam={meetingId} />
    </Suspense>
  );
}
