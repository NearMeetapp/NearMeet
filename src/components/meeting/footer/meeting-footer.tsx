"use client";



import { memo } from "react";

import {
  MessageSquare,
  PhoneOff,
  Settings,
  Smile,
  Users,
} from "lucide-react";



import { RaiseHandButton } from "@/components/meeting/collaboration/moderation/host-controls";

import { CameraButton } from "@/components/meeting/camera-button";

import { MicButton } from "@/components/meeting/mic-button";

import { ScreenShareButton } from "@/components/meeting/screen-share-button";

import { Button } from "@/components/ui/button";

import {

  Popover,

  PopoverContent,

  PopoverTrigger,

} from "@/components/ui/popover";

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

      className={cn("pointer-events-none fixed inset-x-0 bottom-0 z-40 p-4 sm:p-6", className)}

      role="toolbar"

      aria-label="Meeting controls"

    >

      <div className="pointer-events-auto glass-control-bar mx-auto flex max-w-3xl items-center justify-between gap-2 px-3 py-2 sm:px-4 sm:py-3">

        <div className="hidden w-16 sm:block" />

        <div className="flex flex-1 items-center justify-center gap-1 sm:gap-2">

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

              <Button type="button" variant="ghost" size="icon" className="rounded-full" aria-label="Send reaction">

                <Smile className="h-5 w-5" />

              </Button>

            </PopoverTrigger>

            <PopoverContent className="w-auto p-2" align="center">

              <div className="flex gap-1">

                {REACTION_EMOJIS.map((emoji) => (

                  <button

                    key={emoji}

                    type="button"

                    className="rounded p-1 text-xl hover:bg-muted"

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

            className="relative rounded-full"

            aria-label="Participants"

            onClick={() => setSidebarTab("participants")}

          >

            <Users className="h-5 w-5" />

          </Button>

          <Button

            type="button"

            variant="ghost"

            size="icon"

            className="relative rounded-full"

            aria-label="Chat"

            onClick={() => setSidebarTab("chat")}

          >

            <MessageSquare className="h-5 w-5" />

            {chatUnread > 0 && (

              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] text-primary-foreground">

                {chatUnread > 9 ? "9+" : chatUnread}

              </span>

            )}

          </Button>

          <Button

            type="button"

            variant="ghost"

            size="icon"

            aria-label="Settings"

            className="rounded-full"

            onClick={() => openSettings()}

          >

            <Settings className="h-5 w-5" />

          </Button>

          <PictureInPictureButton />

          <FullscreenButton />

        </div>

        <Button

          type="button"

          variant="destructive"

          size="sm"

          className="shrink-0 rounded-full"

          onClick={onLeave}

          aria-label="Leave meeting"

        >

          <PhoneOff className="mr-1 h-4 w-4 sm:mr-2" />

          <span className="hidden sm:inline">Leave</span>

        </Button>

      </div>

    </footer>

  );

});

