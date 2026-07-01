import { MeetingLoading } from "@/components/meeting/loading/meeting-loading";

export default function MeetingRoomLoading() {
  return (
    <div className="flex min-h-dvh items-center justify-center p-6">
      <MeetingLoading stage="checking_meeting" />
    </div>
  );
}
