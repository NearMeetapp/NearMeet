import type { Metadata } from "next";

import { MeetingRoomClient } from "@/components/meeting/shell/meeting-room-client";

export const metadata: Metadata = {
  title: "Meeting Room | NearMeet",
  description: "NearMeet video meeting room",
};

interface MeetingRoomPageProps {
  params: Promise<{ meetingId: string }>;
}

export default async function MeetingRoomPage({ params }: MeetingRoomPageProps) {
  const { meetingId } = await params;
  return <MeetingRoomClient meetingId={meetingId} />;
}
