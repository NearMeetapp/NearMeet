"use client";

import { memo, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ChevronUp,
  Grid3X3,
  Hand,
  Lock,
  Maximize2,
  MessageSquare,
  MonitorUp,
  MoreVertical,
  PhoneOff,
  PictureInPicture2,
  Pin,
  Settings,
  Smile,
  Sparkles,
  Users,
} from "lucide-react";

import { MeetHostPanel } from "@/components/meeting/collaboration/moderation/host-controls";
import { CameraButton } from "@/components/meeting/camera-button";
import { MicButton } from "@/components/meeting/mic-button";
import { ScreenShareButton } from "@/components/meeting/screen-share-button";
import { DeviceSelector } from "@/components/meeting/media/devices/device-selector";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useCamera, useMicrophone, useScreenShare } from "@/hooks/meeting/media";
import { useVideoLayout } from "@/hooks/meeting/media/use-video-layout";
import { useMeetingSettings } from "@/hooks/meeting/experience";
import { useFullscreen } from "@/hooks/meeting/experience/use-fullscreen";
import { usePictureInPicture } from "@/hooks/meeting/experience/use-picture-in-picture";
import { useRaiseHand, useEmojiReaction } from "@/hooks/meeting/collaboration";
import { useChatStore } from "@/stores/chat.store";
import { useMeetingRoomStore } from "@/stores/meeting-room.store";
import { useMeetingStore } from "@/stores/meeting.store";
import { useModerationStore } from "@/stores/moderation.store";
import { REACTION_EMOJIS } from "@/stores/reaction.store";
import type { LayoutViewMode } from "@/types/media.types";
import { cn } from "@/lib/utils";

const LAYOUTS: { mode: LayoutViewMode; label: string }[] = [
  { mode: "gallery", label: "Gallery" },
  { mode: "speaker", label: "Speaker" },
  { mode: "spotlight", label: "Spotlight" },
  { mode: "sidebar", label: "Sidebar" },
];

export interface MeetingFooterProps {
  onLeave: () => void;
  className?: string;
}

export const MeetingFooter = memo(function MeetingFooter({
  onLeave,
  className,
}: MeetingFooterProps) {
  const visible = useMeetingRoomStore((s) => s.footerVisible);
  const sidebarTab = useMeetingRoomStore((s) => s.sidebarTab);
  const sidebarOpen = useMeetingRoomStore((s) => s.sidebarOpen);
  const setSidebarOpen = useMeetingRoomStore((s) => s.setSidebarOpen);
  const setSidebarTab = useMeetingRoomStore((s) => s.setSidebarTab);
  const chatUnread = useChatStore((s) => s.unreadCount);
  const isHost = useMeetingStore((s) => s.isHost);
  const allowScreenShare = useModerationStore((s) => s.allowScreenShare);
  const allowReactions = useModerationStore((s) => s.allowReactions);

  const { enabled: micEnabled, pending: micPending, toggle: toggleMic } = useMicrophone();
  const {
    enabled: cameraEnabled,
    pending: cameraPending,
    toggle: toggleCamera,
    cameraError,
  } = useCamera();
  const { enabled: sharing, isLoading: shareLoading, toggle: toggleShare } = useScreenShare();
  const { isRaised, toggle: toggleHand } = useRaiseHand();
  const { sendReaction } = useEmojiReaction();
  const { openSettings } = useMeetingSettings();
  const { layoutMode, switchLayout } = useVideoLayout();
  const { fullscreen, toggle: toggleFullscreen, isSupported: fullscreenOk } = useFullscreen();
  const { isActive: pipActive, isSupported: pipOk, toggle: togglePip } = usePictureInPicture();
  const [moreOpen, setMoreOpen] = useState(false);
  const [hostOpen, setHostOpen] = useState(false);

  if (!visible) return null;

  const openPanel = (tab: "chat" | "participants") => {
    if (sidebarOpen && sidebarTab === tab) setSidebarOpen(false);
    else setSidebarTab(tab);
  };

  const reactionsBlocked = !isHost && !allowReactions;
  const shareBlocked = !isHost && !allowScreenShare;

  return (
    <footer
      className={cn(
        "meeting-chrome pointer-events-none fixed inset-x-0 bottom-0 z-40 flex flex-wrap items-end justify-center gap-2 px-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:justify-between sm:gap-3 sm:px-5",
        className,
      )}
      role="toolbar"
      aria-label="Meeting controls"
    >
      <Link
        href="/dashboard"
        className="pointer-events-auto mb-1 hidden h-10 w-10 items-center justify-center sm:flex"
        aria-label="NearMeet home"
      >
        <MeetingMark />
      </Link>

      <div className="meeting-control-bar pointer-events-auto">
        <div className="flex items-center">
          <MicButton
            enabled={micEnabled}
            disabled={micPending}
            onClick={toggleMic}
            aria-busy={micPending}
          />
          <DeviceMenu label="Microphone options" className="hidden sm:block">
            <DeviceSelector />
          </DeviceMenu>
        </div>
        <div className="relative flex items-center">
          <CameraButton
            enabled={cameraEnabled}
            disabled={cameraPending}
            onClick={toggleCamera}
            aria-busy={cameraPending}
          />
          {cameraError && (
            <span
              className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-[#f9ab00]"
              aria-hidden
            />
          )}
          <DeviceMenu label="Camera options" className="hidden sm:block">
            <DeviceSelector />
          </DeviceMenu>
        </div>
        <ScreenShareButton
          className="hidden sm:inline-flex"
          sharing={sharing}
          disabled={shareLoading || shareBlocked}
          onClick={toggleShare}
          aria-busy={shareLoading}
          title={shareBlocked ? "The host turned off screen sharing" : undefined}
        />
        <Popover>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="meeting-control-btn hidden sm:inline-flex"
              aria-label="Send a reaction"
              disabled={reactionsBlocked}
            >
              <Smile className="h-5 w-5" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="meeting-menu w-auto p-2" align="center" side="top">
            <div className="flex gap-1">
              {REACTION_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  className="rounded-lg p-1.5 text-xl hover:bg-white/10"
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
          className={cn(
            "meeting-control-btn hidden sm:inline-flex",
            isRaised && "meeting-control-btn-active",
          )}
          aria-label={isRaised ? "Lower hand" : "Raise hand"}
          aria-pressed={isRaised}
          onClick={toggleHand}
        >
          <Hand className="h-5 w-5" />
        </Button>
        <Popover open={moreOpen} onOpenChange={setMoreOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="meeting-control-btn"
              aria-label="More options"
            >
              <MoreVertical className="h-5 w-5" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="meeting-menu" align="center" side="top" sideOffset={12}>
            <div className="border-b border-white/10 px-4 py-3 text-sm text-[#bdc1c6]">
              <p className="font-medium text-[#e8eaed]">In-call options</p>
              <p className="mt-0.5 text-xs">Change the view, or open call settings.</p>
            </div>
            <p className="px-4 pb-1 pt-3 text-xs text-[#9aa0a6]">Adjust view</p>
            {LAYOUTS.map(({ mode, label }) => (
              <button
                key={mode}
                type="button"
                className="meeting-menu-item"
                onClick={() => {
                  switchLayout(mode);
                  setMoreOpen(false);
                }}
              >
                {mode === "gallery" && <Grid3X3 className="h-4 w-4" />}
                {mode === "speaker" && <Maximize2 className="h-4 w-4" />}
                {mode === "spotlight" && <Pin className="h-4 w-4" />}
                {mode === "sidebar" && <MonitorUp className="h-4 w-4" />}
                {label}
                {layoutMode === mode && <span className="ml-auto text-xs text-[#b7d4c3]">On</span>}
              </button>
            ))}
            <div className="my-1 h-px bg-white/10 sm:hidden" />
            <button
              type="button"
              className="meeting-menu-item sm:hidden"
              disabled={shareLoading || shareBlocked}
              onClick={() => {
                toggleShare();
                setMoreOpen(false);
              }}
            >
              <MonitorUp className="h-4 w-4" />
              {sharing ? "Stop sharing" : "Share screen"}
            </button>
            <button
              type="button"
              className="meeting-menu-item sm:hidden"
              onClick={() => {
                toggleHand();
                setMoreOpen(false);
              }}
            >
              <Hand className="h-4 w-4" />
              {isRaised ? "Lower hand" : "Raise hand"}
            </button>
            <div className="my-1 h-px bg-white/10" />
            <button
              type="button"
              className="meeting-menu-item"
              disabled={!fullscreenOk}
              onClick={() => {
                toggleFullscreen();
                setMoreOpen(false);
              }}
            >
              <Maximize2 className="h-4 w-4" />
              {fullscreen ? "Exit full screen" : "Full screen"}
            </button>
            <button
              type="button"
              className="meeting-menu-item"
              disabled={!pipOk}
              onClick={() => {
                togglePip();
                setMoreOpen(false);
              }}
            >
              <PictureInPicture2 className="h-4 w-4" />
              {pipActive ? "Close picture-in-picture" : "Open picture-in-picture"}
            </button>
            <button
              type="button"
              className="meeting-menu-item"
              onClick={() => {
                openSettings("video");
                setMoreOpen(false);
              }}
            >
              <Sparkles className="h-4 w-4" />
              Backgrounds and effects
            </button>
            <div className="my-1 h-px bg-white/10" />
            <button
              type="button"
              className="meeting-menu-item"
              onClick={() => {
                openSettings();
                setMoreOpen(false);
              }}
            >
              <Settings className="h-4 w-4" />
              Settings
            </button>
          </PopoverContent>
        </Popover>
        <button
          type="button"
          className="meeting-leave-btn ml-1"
          onClick={onLeave}
          aria-label="Leave call"
        >
          <PhoneOff className="h-5 w-5" />
        </button>
      </div>

      <div className="meeting-control-bar pointer-events-auto">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className={cn(
            "meeting-control-btn relative",
            sidebarOpen && sidebarTab === "chat" && "meeting-control-btn-active",
          )}
          aria-label="Chat"
          onClick={() => openPanel("chat")}
        >
          <MessageSquare className="h-5 w-5" />
          {chatUnread > 0 && (
            <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#b7d4c3] px-1 text-[9px] font-medium text-[#1a2420]">
              {chatUnread > 9 ? "9+" : chatUnread}
            </span>
          )}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className={cn(
            "meeting-control-btn",
            sidebarOpen && sidebarTab === "participants" && "meeting-control-btn-active",
          )}
          aria-label="People"
          onClick={() => openPanel("participants")}
        >
          <Users className="h-5 w-5" />
        </Button>
        {isHost && (
          <Popover open={hostOpen} onOpenChange={setHostOpen}>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className={cn("meeting-control-btn", hostOpen && "meeting-control-btn-active")}
                aria-label="Host controls"
              >
                <Lock className="h-5 w-5" />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className="meeting-menu w-[min(360px,calc(100vw-1.5rem))] p-0 pb-4"
              align="end"
              side="top"
              sideOffset={12}
            >
              <div className="flex items-center justify-between px-4 py-3">
                <h2 className="text-base font-medium">Host controls</h2>
                <button
                  type="button"
                  className="rounded-full p-1 text-[#e8eaed] hover:bg-white/10"
                  aria-label="Close host controls"
                  onClick={() => setHostOpen(false)}
                >
                  <span className="sr-only">Close</span>×
                </button>
              </div>
              <MeetHostPanel />
            </PopoverContent>
          </Popover>
        )}
      </div>
    </footer>
  );
});

function MeetingMark() {
  return (
    <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden className="text-[#c5d5cb]">
      <rect width="32" height="32" rx="8" fill="#2c3330" />
      <path
        d="M8 11.5h10.2a2.2 2.2 0 0 1 2.2 2.2v4.6a2.2 2.2 0 0 1-2.2 2.2H8a2.2 2.2 0 0 1-2.2-2.2v-4.6A2.2 2.2 0 0 1 8 11.5Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M20.4 14.2 25 12.2v7.6l-4.6-2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DeviceMenu({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn("mr-1 flex h-8 w-5 items-center justify-center text-[#e8eaed]", className)}
          aria-label={label}
        >
          <ChevronUp className="h-4 w-4" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="meeting-menu w-72 p-3" side="top" align="center">
        {children}
      </PopoverContent>
    </Popover>
  );
}
