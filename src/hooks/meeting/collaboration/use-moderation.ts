"use client";

import { useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useMeetingStore } from "@/stores/meeting.store";
import { useMeetingRoomStore } from "@/stores/meeting-room.store";
import { useModerationStore } from "@/stores/moderation.store";
import type { LiveKitParticipantRole } from "@/types/livekit.types";
import type { ModerationActionType } from "@/types/collaboration.types";
import {
  COLLABORATION_RATE_LIMITS,
  checkClientRateLimit,
} from "@/utils/collaboration/rate-limit";
import { notify } from "@/lib/toast";

async function participantAction(body: Record<string, unknown>) {
  const res = await fetch("/api/livekit/participants", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "Action failed");
  return json;
}

function canModerate(isHost: boolean, isModerator: boolean): boolean {
  return isHost || isModerator;
}

export function useModeration() {
  const meetingId = useMeetingRoomStore((s) => s.meetingId);
  const isHost = useMeetingStore((s) => s.isHost);
  const addAudit = useModerationStore((s) => s.addAuditEntry);
  const setLocked = useModerationStore((s) => s.setLocked);
  const queryClient = useQueryClient();
  const isModerator = false;

  const invalidate = useCallback(() => {
    if (meetingId) {
      queryClient.invalidateQueries({ queryKey: ["livekit", "participants", meetingId] });
      queryClient.invalidateQueries({ queryKey: ["livekit", "room", meetingId] });
    }
  }, [meetingId, queryClient]);

  const runAction = useCallback(
    async (
      apiAction: string,
      payload: Record<string, unknown>,
      auditAction: ModerationActionType,
      targetIdentity?: string,
    ) => {
      if (!meetingId) return;
      if (!canModerate(isHost, isModerator)) {
        notify.error("You do not have permission for this action");
        return;
      }
      if (!checkClientRateLimit(`mod:${apiAction}`, COLLABORATION_RATE_LIMITS.moderation)) {
        notify.warning("Too many moderation actions — please wait");
        return;
      }
      try {
        await participantAction({ meetingId, action: apiAction, ...payload });
        addAudit({
          action: auditAction,
          actorIdentity: "local",
          targetIdentity,
          createdAt: new Date().toISOString(),
          success: true,
        });
        invalidate();
        notify.success("Action completed");
      } catch (e) {
        addAudit({
          action: auditAction,
          actorIdentity: "local",
          targetIdentity,
          createdAt: new Date().toISOString(),
          success: false,
        });
        notify.error(e instanceof Error ? e.message : "Action failed");
      }
    },
    [meetingId, isHost, isModerator, addAudit, invalidate],
  );

  const muteParticipant = useCallback(
    (identity: string, trackSid: string, muted = true) =>
      runAction("mute", { identity, trackSid, muted }, "mute", identity),
    [runAction],
  );

  const removeParticipant = useCallback(
    (identity: string) => runAction("remove", { identity }, "remove", identity),
    [runAction],
  );

  const promoteParticipant = useCallback(
    (identity: string, role: LiveKitParticipantRole = "MODERATOR") =>
      runAction("promote", { identity, role }, "promote", identity),
    [runAction],
  );

  const demoteParticipant = useCallback(
    (identity: string) => runAction("demote", { identity }, "demote", identity),
    [runAction],
  );

  const transferHost = useCallback(
    (identity: string) => {
      if (!isHost) {
        notify.error("Only the host can transfer host role");
        return;
      }
      return runAction("transfer_host", { identity }, "transfer_host", identity);
    },
    [isHost, runAction],
  );

  const admitParticipant = useCallback(
    (identity: string) => runAction("admit", { identity }, "admit", identity),
    [runAction],
  );

  const rejectParticipant = useCallback(
    (identity: string) => runAction("remove", { identity }, "remove", identity),
    [runAction],
  );

  const lockRoom = useMutation({
    mutationFn: () =>
      fetch("/api/livekit/room/lock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ meetingId }),
      }).then(async (r) => {
        if (!r.ok) throw new Error("Failed to lock room");
      }),
    onSuccess: () => {
      setLocked(true);
      invalidate();
      notify.success("Room locked");
    },
  });

  const unlockRoom = useMutation({
    mutationFn: () =>
      fetch("/api/livekit/room/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ meetingId }),
      }).then(async (r) => {
        if (!r.ok) throw new Error("Failed to unlock room");
      }),
    onSuccess: () => {
      setLocked(false);
      invalidate();
      notify.success("Room unlocked");
    },
  });

  return {
    isHost,
    isModerator,
    canModerate: canModerate(isHost, isModerator),
    muteParticipant,
    removeParticipant,
    promoteParticipant,
    demoteParticipant,
    transferHost,
    admitParticipant,
    rejectParticipant,
    lockRoom: () => lockRoom.mutate(),
    unlockRoom: () => unlockRoom.mutate(),
  };
}
