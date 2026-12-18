"use client";

import { memo } from "react";
import { MessageSquare, PhoneOff, Settings, Smile, Users } from "lucide-react";

import { RaiseHandButton } from "@/components/meeting/collaboration/moderation/host-controls";
import { CameraButton } from "@/components/meeting/camera-button";
import { MicButton } from "@/components/meeting/mic-button";
import { ScreenShareButton } from "@/components/meeting/screen-share-button";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useCamera, useMicrophone, useScreenShare } from "@/hooks/meeting/media";
import { useMeetingSettings } from "@/hooks/meeting/experience";
import { useRaiseHand, useEmojiReaction } from "@/hooks/meeting/collaboration";
import {
  FullscreenButton,
  PictureInPictureButton,
} from "@/components/meeting/experience/pip-fullscreen-buttons";
import { useChatStore } from "@/stores/chat.store";
import { useMeetingRoomStore } from "@/stores/meeting-room.store";
import { REACTION_EMOJIS } from "@/stores/reaction.store";
import { cn } from "@/lib/utils";

export interface MeetingFooterProps {
  onLeave: () => void;
  className?: string;
}

export const MeetingFooter = memo(function MeetingFooter({ onLeave, className }: MeetingFooterProps) {
  const visible = useMeetingRoomStore((s) => s.footerVisible);
  const setSidebarTab = useMeetingRoomStore((s) => s.setSidebarTab);
  const chatUnread = useChatStore((s) => s.unreadCount);

  const { enabled: micEnabled, pending: micPending, toggle: toggleMic } = useMicrophone();
  const { enabled: cameraEnabled, pending: cameraPending, toggle: toggleCamera } = useCamera();
  const { enabled: sharing, isLoading: shareLoading, toggle: toggleShare } = useScreenShare();
  const { isRaised, toggle: toggleHand } = useRaiseHand();
  const { sendReaction } = useEmojiReaction();
  const { openSettings } = useMeetingSettings();

  if (!visible) return null;

  return (
    <footer
      className={cn(
        "meeting-chrome pointer-events-none fixed inset-x-0 bottom-0 z-40 p-4 sm:p-5",
        className,
      )}
      role="toolbar"
      aria-label="Meeting controls"
    >
      <div className="meeting-control-bar pointer-events-auto">
        <div className="hidden w-14 sm:block" />
        <div className="flex flex-1 items-center justify-center gap-1 sm:gap-1.5">
          <MicButton
            enabled={micEnabled}
            disabled={micPending}
            onClick={toggleMic}
            aria-busy={micPending}
          />
          <CameraButton
            enabled={cameraEnabled}
            disabled={cameraPending}
            onClick={toggleCamera}
            aria-busy={cameraPending}
          />
          <ScreenShareButton
            sharing={sharing}
            disabled={shareLoading}
            onClick={toggleShare}
            aria-busy={shareLoading}
          />
          <RaiseHandButton isRaised={isRaised} onToggle={toggleHand} />
          <Popover>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="meeting-control-btn"
                aria-label="Send reaction"
              >
                <Smile className="h-5 w-5" />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className="w-auto rounded-[12px] border-white/10 bg-[#141414] p-2"
              align="center"
            >
              <div className="flex gap-1">
                {REACTION_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    className="rounded-[8px] p-1.5 text-xl hover:bg-white/10"
                    onClick={() => void sendReaction(emoji)}
                    aria-label={`React ${emoji}`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </PopoverContent>
          </Popover>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="meeting-control-btn relative"
            aria-label="Participants"
            onClick={() => setSidebarTab("participants")}
          >
            <Users className="h-5 w-5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="meeting-control-btn relative"
            aria-label="Chat"
            onClick={() => setSidebarTab("chat")}
          >
            <MessageSquare className="h-5 w-5" />
            {chatUnread > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-[6px] bg-[hsl(var(--near-brand))] px-1 text-[9px] font-medium text-[#171717]">
                {chatUnread > 9 ? "9+" : chatUnread}
              </span>
            )}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Settings"
            className="meeting-control-btn"
            onClick={() => openSettings()}
          >
            <Settings className="h-5 w-5" />
          </Button>
          <PictureInPictureButton />
          <FullscreenButton />
        </div>
        <button type="button" className="meeting-leave-btn" onClick={onLeave} aria-label="Leave meeting">
          <PhoneOff className="h-4 w-4" />
          <span className="hidden sm:inline">Leave</span>
        </button>
      </div>
    </footer>
  );
});
