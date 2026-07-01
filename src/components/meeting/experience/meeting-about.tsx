"use client";

import { memo } from "react";

import { useMeetingInfo } from "@/hooks/meeting/experience/use-meeting-diagnostics";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-1.5 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="truncate text-right font-medium">{value ?? "—"}</span>
    </div>
  );
}

export const MeetingAbout = memo(function MeetingAbout() {
  const info = useMeetingInfo();

  const duration = info.durationSecs
    ? `${Math.floor(info.durationSecs / 60)}m ${info.durationSecs % 60}s`
    : "—";

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold">{info.meetingTitle ?? "Untitled meeting"}</h3>
        <p className="text-xs text-muted-foreground">Meeting information</p>
      </div>
      <Separator />
      <InfoRow label="Meeting code" value={info.meetingCode} />
      <InfoRow label="Room ID" value={info.meetingId} />
      <InfoRow label="LiveKit SID" value={info.roomSid} />
      <InfoRow label="Role" value={info.isHost ? "Host" : "Participant"} />
      <InfoRow
        label="Started"
        value={info.joinedAt ? new Date(info.joinedAt).toLocaleString() : "—"}
      />
      <InfoRow label="Duration" value={duration} />
      <InfoRow label="Participants" value={info.participantCount} />
      <InfoRow label="Connection quality" value={<Badge variant="outline">{info.networkQuality}</Badge>} />
      <InfoRow label="Region" value={info.region} />
      <InfoRow label="Server" value={info.serverUrl} />
    </div>
  );
});

export const MeetingInfo = MeetingAbout;
