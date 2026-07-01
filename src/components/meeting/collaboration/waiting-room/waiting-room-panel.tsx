"use client";

import { memo } from "react";
import { Check, X } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useWaitingRoom } from "@/hooks/meeting/collaboration";
import { cn } from "@/lib/utils";

export interface WaitingRoomCardItemProps {
  identity: string;
  displayName: string;
  walletAddress?: string;
  joinedAt: string;
  onAdmit: () => void;
  onReject: () => void;
}

export const WaitingRoomCardItem = memo(function WaitingRoomCardItem({
  displayName,
  walletAddress,
  joinedAt,
  onAdmit,
  onReject,
}: WaitingRoomCardItemProps) {
  return (
    <div className="flex items-center gap-3 rounded-lg border p-3">
      <Avatar className="h-10 w-10">
        <AvatarFallback>{displayName.slice(0, 2).toUpperCase()}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{displayName}</p>
        {walletAddress && <p className="truncate text-[10px] text-muted-foreground">{walletAddress}</p>}
        <p className="text-[10px] text-muted-foreground">{new Date(joinedAt).toLocaleTimeString()}</p>
      </div>
      <div className="flex gap-1">
        <Button type="button" size="icon" variant="outline" onClick={onAdmit} aria-label="Admit">
          <Check className="h-4 w-4" />
        </Button>
        <Button type="button" size="icon" variant="destructive" onClick={onReject} aria-label="Reject">
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
});

export interface WaitingRoomPanelProps {
  className?: string;
}

export const WaitingRoomPanel = memo(function WaitingRoomPanel({ className }: WaitingRoomPanelProps) {
  const { queue, searchQuery, setSearchQuery, admit, reject, admitAll, rejectAll, canManage } =
    useWaitingRoom();

  if (!canManage) return null;

  return (
    <div className={cn("space-y-3 p-3", className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">Waiting room ({queue.length})</h3>
        {queue.length > 0 && (
          <div className="flex gap-1">
            <Button type="button" size="sm" variant="outline" onClick={admitAll}>
              Admit all
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={rejectAll}>
              Reject all
            </Button>
          </div>
        )}
      </div>
      <Input
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="Search waiting…"
        className="h-8 text-xs"
      />
      <div className="space-y-2">
        {queue.length === 0 ? (
          <p className="text-xs text-muted-foreground">No one is waiting</p>
        ) : (
          queue.map((e) => (
            <WaitingRoomCardItem
              key={e.identity}
              {...e}
              onAdmit={() => admit(e.identity)}
              onReject={() => reject(e.identity)}
            />
          ))
        )}
      </div>
    </div>
  );
});
