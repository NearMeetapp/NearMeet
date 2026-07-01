"use client";

import { Hand, MessageSquare, MoreHorizontal, Users } from "lucide-react";
import { LeaveMeetingButton } from "@/components/common/leave-meeting-button";
import { Button } from "@/components/ui/button";
import { CameraButton } from "@/components/meeting/camera-button";
import { CopyInviteButton } from "@/components/meeting/copy-invite-button";
import { MeetingTimer } from "@/components/meeting/meeting-timer";
import { MicButton } from "@/components/meeting/mic-button";
import { ParticipantBadge } from "@/components/meeting/participant-badge";
import { RecordingIndicator } from "@/components/meeting/recording-indicator";
import { ScreenShareButton } from "@/components/meeting/screen-share-button";
import { cn } from "@/lib/utils";

export interface MeetingControlBarProps extends React.HTMLAttributes<HTMLDivElement> {
  meetingCode?: string;
  meetingName?: string;
  participantCount?: number;
  maxParticipants?: number;
  micEnabled?: boolean;
  cameraEnabled?: boolean;
  screenSharing?: boolean;
  isRecording?: boolean;
  recordingDuration?: string;
  startedAt?: Date | null;
  handRaised?: boolean;
  isHost?: boolean;
  onMicToggle?: () => void;
  onCameraToggle?: () => void;
  onScreenShareToggle?: () => void;
  onRaiseHand?: () => void;
  onChatToggle?: () => void;
  onParticipantsToggle?: () => void;
  onLeave?: () => void;
  onMore?: () => void;
  loading?: boolean;
}

export function MeetingControlBar({
  meetingCode,
  meetingName,
  participantCount = 0,
  maxParticipants,
  micEnabled = true,
  cameraEnabled = true,
  screenSharing = false,
  isRecording = false,
  recordingDuration,
  startedAt,
  handRaised = false,
  onMicToggle,
  onCameraToggle,
  onScreenShareToggle,
  onRaiseHand,
  onChatToggle,
  onParticipantsToggle,
  onLeave,
  onMore,
  loading = false,
  className,
  ...props
}: MeetingControlBarProps) {
  return (
    <div
      role="toolbar"
      aria-label="Meeting controls"
      className={cn(
        "glass-control-bar fixed bottom-6 left-1/2 z-50 w-[calc(100%-2rem)] max-w-3xl -translate-x-1/2",
        className,
      )}
      {...props}
    >
      {/* Left cluster — status */}
      <div className="absolute left-4 hidden items-center gap-3 sm:flex">
        <MeetingTimer startedAt={startedAt} />
        <RecordingIndicator isRecording={isRecording} duration={recordingDuration} />
        <ParticipantBadge count={participantCount} max={maxParticipants} />
      </div>

      {/* Center — media controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        <MicButton enabled={micEnabled} onClick={onMicToggle} disabled={loading} />
        <CameraButton enabled={cameraEnabled} onClick={onCameraToggle} disabled={loading} />
        <ScreenShareButton
          sharing={screenSharing}
          onClick={onScreenShareToggle}
          disabled={loading}
        />
        <Button
          variant="ghost"
          size="icon"
          onClick={onRaiseHand}
          aria-label={handRaised ? "Lower hand" : "Raise hand"}
          aria-pressed={handRaised}
          className={cn("rounded-full", handRaised && "bg-warning/20 text-warning")}
        >
          <Hand className="h-5 w-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={onChatToggle}
          aria-label="Toggle chat"
          className="rounded-full"
        >
          <MessageSquare className="h-5 w-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={onParticipantsToggle}
          aria-label="Show participants"
          className="rounded-full"
        >
          <Users className="h-5 w-5" />
        </Button>
        {meetingCode && (
          <CopyInviteButton
            meetingCode={meetingCode}
            meetingName={meetingName}
            size="icon"
            variant="ghost"
            className="hidden rounded-full sm:inline-flex"
          />
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={onMore}
          aria-label="More options"
          className="rounded-full"
        >
          <MoreHorizontal className="h-5 w-5" />
        </Button>
      </div>

      {/* Right — leave */}
      <div className="absolute right-4">
        <LeaveMeetingButton size="sm" onClick={onLeave} loading={loading} />
      </div>
    </div>
  );
}
