"use client";

import { useCallback, useMemo } from "react";

import { useWaitingRoomStore } from "@/stores/waiting-room.store";
import { useParticipantsPanel } from "./use-participants-panel";
import { useModeration } from "./use-moderation";

export function useWaitingRoom() {
  const { waitingRoom } = useParticipantsPanel();
  const queue = useWaitingRoomStore((s) => s.queue);
  const searchQuery = useWaitingRoomStore((s) => s.searchQuery);
  const setSearchQuery = useWaitingRoomStore((s) => s.setSearchQuery);
  const { admitParticipant, rejectParticipant, isHost, isModerator } = useModeration();

  const entries = useMemo(() => {
    const fromLive = waitingRoom.map((p) => ({
      identity: p.identity,
      displayName: p.displayName,
      walletAddress: p.walletAddress,
      joinedAt: p.joinedAt ?? new Date().toISOString(),
    }));
    const merged = fromLive.length > 0 ? fromLive : queue;
    if (!searchQuery.trim()) return merged;
    const q = searchQuery.toLowerCase();
    return merged.filter(
      (e) =>
        e.displayName.toLowerCase().includes(q) ||
        e.walletAddress?.toLowerCase().includes(q),
    );
  }, [waitingRoom, queue, searchQuery]);

  const admit = useCallback(
    (identity: string) => {
      if (!isHost && !isModerator) return;
      admitParticipant(identity);
      useWaitingRoomStore.getState().removeFromQueue(identity);
    },
    [admitParticipant, isHost, isModerator],
  );

  const reject = useCallback(
    (identity: string) => {
      if (!isHost && !isModerator) return;
      rejectParticipant(identity);
      useWaitingRoomStore.getState().removeFromQueue(identity);
    },
    [rejectParticipant, isHost, isModerator],
  );

  const admitAll = useCallback(() => {
    entries.forEach((e) => admit(e.identity));
  }, [entries, admit]);

  const rejectAll = useCallback(() => {
    entries.forEach((e) => reject(e.identity));
  }, [entries, reject]);

  return {
    queue: entries,
    searchQuery,
    setSearchQuery,
    admit,
    reject,
    admitAll,
    rejectAll,
    canManage: isHost || isModerator,
  };
}
