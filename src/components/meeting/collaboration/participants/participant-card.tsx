"use client";

import { memo, useState } from "react";
import {
  Hand,
  Mic,
  MicOff,
  MoreHorizontal,
  Pin,
  Video,
  VideoOff,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { QualityBadge } from "@/components/meeting/media/connection/quality-badge";
import { useModeration } from "@/hooks/meeting/collaboration";
import { useParticipantGridStore } from "@/stores/participant-grid.store";
import { notify } from "@/lib/toast";
import { cn } from "@/lib/utils";
import type { ParticipantPanelEntry } from "@/types/collaboration.types";
import { RoleBadge } from "../badges/role-badge";
import { PresenceIndicator } from "../shared/presence-indicator";

export interface ParticipantCardProps {
  participant: ParticipantPanelEntry;
  className?: string;
}

export const ParticipantCard = memo(function ParticipantCard({
  participant: p,
  className,
}: ParticipantCardProps) {
  const { canModerate, muteParticipant, removeParticipant, promoteParticipant, demoteParticipant, transferHost, isHost } =
    useModeration();
  const pinParticipant = useParticipantGridStore((s) => s.pinParticipant);
  const [confirmAction, setConfirmAction] = useState<"remove" | "transfer" | null>(null);

  const presenceStatus = p.isSpeaking
    ? "speaking"
    : p.isMuted
      ? "muted"
      : p.isScreenSharing
        ? "sharing"
        : "online";

  return (
    <>
      <div
        className={cn(
          "flex items-center gap-2.5 rounded-[10px] p-2 transition-colors hover:bg-white/[0.04]",
          p.isSpeaking && "ring-1 ring-[hsl(158_100%_46%/0.35)]",
          className,
        )}
      >
        <div className="relative">
          <Avatar className="h-9 w-9 rounded-[10px]">
            <AvatarFallback className="rounded-[10px] bg-white/10 text-[11px] font-medium tracking-[-0.02em]">
              {p.walletAddress?.slice(0, 2).toUpperCase() ?? p.displayName.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <PresenceIndicator
            status={presenceStatus}
            className="absolute -bottom-0.5 -right-0.5 ring-2 ring-[#121212]"
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1">
            <span className="truncate text-[13px] font-medium tracking-[-0.02em] text-white">
              {p.displayName}
            </span>
            {p.isLocal && <span className="text-[10px] text-white/40">(You)</span>}
            <RoleBadge role={p.role} />
            {p.isHandRaised && <Hand className="h-3 w-3 text-warning" aria-label="Hand raised" />}
            {p.isPinned && <Pin className="h-3 w-3 text-white/40" />}
          </div>
          {p.walletAddress && (
            <p className="truncate font-mono text-[10px] tracking-wide text-white/35">
              {p.walletAddress}
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {p.isMuted ? <MicOff className="h-3.5 w-3.5 text-destructive" /> : <Mic className="h-3.5 w-3.5" />}
          {p.isCameraOff ? <VideoOff className="h-3.5 w-3.5" /> : <Video className="h-3.5 w-3.5" />}
          <QualityBadge quality={p.connectionQuality} compact />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="ghost" size="icon" className="h-7 w-7" aria-label="Participant actions">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => pinParticipant(p.isPinned ? null : p.identity)}>
                {p.isPinned ? "Unpin" : "Pin"}
              </DropdownMenuItem>
              {p.walletAddress && (
                <DropdownMenuItem
                  onClick={() => {
                    void navigator.clipboard.writeText(p.walletAddress!);
                    notify.success("Wallet copied");
                  }}
                >
                  Copy wallet
                </DropdownMenuItem>
              )}
              {canModerate && !p.isLocal && p.role !== "host" && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => muteParticipant(p.identity, "mic", true)}>
                    Mute
                  </DropdownMenuItem>
                  {isHost && (
                    <>
                      <DropdownMenuItem onClick={() => promoteParticipant(p.identity, "MODERATOR")}>
                        Promote to moderator
                      </DropdownMenuItem>
                      {p.role === "moderator" && (
                        <DropdownMenuItem onClick={() => demoteParticipant(p.identity)}>
                          Demote
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem onClick={() => setConfirmAction("transfer")}>
                        Transfer host
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuItem
                    className="text-destructive"
                    onClick={() => setConfirmAction("remove")}
                  >
                    Remove
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <AlertDialog open={confirmAction !== null} onOpenChange={() => setConfirmAction(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmAction === "remove" ? "Remove participant?" : "Transfer host?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmAction === "remove"
                ? `Remove ${p.displayName} from the meeting?`
                : `Make ${p.displayName} the meeting host?`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (confirmAction === "remove") removeParticipant(p.identity);
                if (confirmAction === "transfer") transferHost(p.identity);
                setConfirmAction(null);
              }}
            >
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
});

export const ParticipantActions = ParticipantCard;

export interface MeetingParticipantsProps {
  participants: ParticipantPanelEntry[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const MeetingParticipants = memo(function MeetingParticipants({
  participants,
  searchQuery,
  onSearchChange,
}: MeetingParticipantsProps) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <Input
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Search participants…"
        className="mx-3 mt-2 h-8 text-xs"
        aria-label="Search participants"
      />
      <div className="flex-1 overflow-y-auto p-2" role="list">
        {participants.length === 0 ? (
          <p className="p-4 text-center text-sm text-muted-foreground">No participants found</p>
        ) : (
          participants.map((p) => (
            <ParticipantCard key={p.identity} participant={p} />
          ))
        )}
      </div>
    </div>
  );
});
