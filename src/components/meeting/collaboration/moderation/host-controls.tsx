"use client";

import { memo } from "react";
import { Hand, Lock, LockOpen, MicOff, UserCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useModeration } from "@/hooks/meeting/collaboration";
import { useModerationStore } from "@/stores/moderation.store";
import { cn } from "@/lib/utils";

export interface HostControlsProps {
  className?: string;
}

export const HostControls = memo(function HostControls({ className }: HostControlsProps) {
  const { isHost, lockRoom, unlockRoom } = useModeration();

  if (!isHost) return null;

  return (
    <div
      className={cn("flex flex-wrap gap-2 border-b border-glass-border/50 p-3", className)}
      role="toolbar"
      aria-label="Host controls"
    >
      <Button type="button" variant="outline" size="sm" onClick={lockRoom}>
        <Lock className="mr-1 h-3 w-3" /> Lock room
      </Button>
      <Button type="button" variant="outline" size="sm" onClick={unlockRoom}>
        <LockOpen className="mr-1 h-3 w-3" /> Unlock
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled
        title="Use participant menu to mute"
      >
        <MicOff className="mr-1 h-3 w-3" /> Mute all
      </Button>
    </div>
  );
});

export const MeetHostPanel = memo(function MeetHostPanel({ className }: { className?: string }) {
  const { isHost, lockRoom, unlockRoom } = useModeration();
  const hostManagement = useModerationStore((s) => s.hostManagement);
  const allowScreenShare = useModerationStore((s) => s.allowScreenShare);
  const allowReactions = useModerationStore((s) => s.allowReactions);
  const setHostManagement = useModerationStore((s) => s.setHostManagement);
  const setAllowScreenShare = useModerationStore((s) => s.setAllowScreenShare);
  const setAllowReactions = useModerationStore((s) => s.setAllowReactions);

  if (!isHost) return null;

  return (
    <div className={cn("flex h-full flex-col text-[#e8eaed]", className)}>
      <p className="px-4 pt-3 text-sm leading-relaxed text-[#bdc1c6]">
        Use these host settings to keep control of your meeting. Only hosts have access to these
        controls.
      </p>
      <h3 className="px-4 pb-2 pt-5 text-sm font-medium">Meeting moderation</h3>
      <div className="mx-3 overflow-hidden rounded-xl bg-[#3c4043]">
        <label className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
          Host management
          <Switch
            checked={hostManagement}
            onCheckedChange={(checked) => {
              setHostManagement(checked);
              if (checked) lockRoom();
              else unlockRoom();
            }}
            aria-label="Host management"
            className="data-[state=checked]:bg-[#8fbfa4] data-[state=unchecked]:bg-[#5f6368]"
          />
        </label>
        <p className="px-4 pb-3 text-xs leading-relaxed text-[#bdc1c6]">
          Restrict what other people can turn on. Screen sharing and reactions follow the switches
          below.
        </p>
        <div className="border-t border-white/10 px-4 py-3">
          <p className="mb-2 text-xs text-[#9aa0a6]">Let contributors</p>
          <label className="flex items-center justify-between py-2 text-sm">
            Share their screen
            <Switch
              checked={allowScreenShare}
              onCheckedChange={setAllowScreenShare}
              aria-label="Let contributors share their screen"
              className="data-[state=checked]:bg-[#8fbfa4] data-[state=unchecked]:bg-[#5f6368]"
            />
          </label>
          <label className="flex items-center justify-between py-2 text-sm">
            Send reactions
            <Switch
              checked={allowReactions}
              onCheckedChange={setAllowReactions}
              aria-label="Let contributors send reactions"
              className="data-[state=checked]:bg-[#8fbfa4] data-[state=unchecked]:bg-[#5f6368]"
            />
          </label>
        </div>
      </div>
    </div>
  );
});

export const ModeratorControls = memo(function ModeratorControls({ className }: HostControlsProps) {
  const { isModerator, canModerate } = useModeration();
  if (!canModerate || isModerator === false) return null;
  return (
    <div className={cn("px-3 py-2 text-xs text-muted-foreground", className)}>
      Moderator controls enabled
    </div>
  );
});

export interface RaiseHandButtonProps {
  isRaised: boolean;
  onToggle: () => void;
  className?: string;
}

export const RaiseHandButton = memo(function RaiseHandButton({
  isRaised,
  onToggle,
  className,
}: RaiseHandButtonProps) {
  return (
    <Button
      type="button"
      variant={isRaised ? "secondary" : "ghost"}
      size="icon"
      className={cn("meeting-control-btn", isRaised && "meeting-control-btn-active", className)}
      onClick={onToggle}
      aria-label={isRaised ? "Lower hand" : "Raise hand"}
      aria-pressed={isRaised}
    >
      <Hand className="h-5 w-5" />
    </Button>
  );
});

export interface RaiseHandQueueProps {
  queue: Array<{ identity: string; displayName: string; raisedAt: string }>;
  className?: string;
}

export const RaiseHandQueue = memo(function RaiseHandQueue({
  queue,
  className,
}: RaiseHandQueueProps) {
  if (queue.length === 0) return null;
  return (
    <div className={cn("border-b border-white/10 p-3", className)}>
      <p className="mb-2 text-[11px] font-medium tracking-[-0.01em] text-white/55">
        Raised hands ({queue.length})
      </p>
      <ul className="space-y-1">
        {queue.map((h) => (
          <li
            key={h.identity}
            className="flex items-center gap-2 text-[12px] font-medium tracking-[-0.015em] text-white/85"
          >
            <UserCheck className="h-3 w-3 text-[hsl(var(--near-brand))]" />
            {h.displayName}
          </li>
        ))}
      </ul>
    </div>
  );
});
