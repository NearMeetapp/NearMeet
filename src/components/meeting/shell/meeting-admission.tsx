"use client";

import { memo, useEffect, useRef, useState } from "react";
import { ConnectionState, RoomEvent, type Room } from "livekit-client";
import { useRoomContext } from "@livekit/components-react";
import { Check, PhoneOff, X } from "lucide-react";

import { useWaitingRoom } from "@/hooks/meeting/collaboration";
import { useMeetingRoomStore } from "@/stores/meeting-room.store";

function canEnterMeeting(
  room: Room,
  requiresLobby: boolean,
  isHost: boolean,
): boolean {
  if (isHost || !requiresLobby) return true;
  if (room.state !== ConnectionState.Connected) return false;
  const permissions = room.localParticipant.permissions;
  return Boolean(permissions?.canPublish && permissions?.canSubscribe);
}

export function useMeetingAdmission(requiresLobby: boolean, isHost: boolean) {
  const room = useRoomContext();
  const [admitted, setAdmitted] = useState(isHost || !requiresLobby);

  useEffect(() => {
    const evaluate = () => {
      setAdmitted(canEnterMeeting(room, requiresLobby, isHost));
    };

    evaluate();
    room.on(RoomEvent.Connected, evaluate);
    room.on(RoomEvent.ParticipantPermissionsChanged, evaluate);
    return () => {
      room.off(RoomEvent.Connected, evaluate);
      room.off(RoomEvent.ParticipantPermissionsChanged, evaluate);
    };
  }, [room, requiresLobby, isHost]);

  return admitted;
}

export const GuestLobby = memo(function GuestLobby({ onLeave }: { onLeave: () => void }) {
  const title = useMeetingRoomStore((s) => s.meetingTitle);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let cancelled = false;
    const video = videoRef.current;

    async function startPreview() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setPreviewError("This browser cannot access a camera or microphone.");
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: { width: 1280, height: 720 },
        });
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        if (video) {
          video.srcObject = stream;
          await video.play().catch(() => undefined);
        }
      } catch {
        if (!cancelled) {
          setPreviewError("Allow camera and microphone access, then try again from the meeting controls.");
        }
      }
    }

    void startPreview();
    return () => {
      cancelled = true;
      stream?.getTracks().forEach((track) => track.stop());
      if (video) video.srcObject = null;
    };
  }, []);

  return (
    <div className="meeting-lobby">
      <div className="meeting-lobby-card">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-white/45">Waiting room</p>
        <h1 className="mt-2 text-2xl font-medium tracking-[-0.03em] text-white">{title || "Meeting"}</h1>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/60">
          The host needs to let you in. You can check your camera while you wait. Mic and camera turn on after you are admitted.
        </p>
        <div className="meeting-lobby-preview">
          <video ref={videoRef} muted playsInline className="h-full w-full scale-x-[-1] object-cover" />
          {previewError && (
            <p className="absolute inset-x-4 bottom-4 rounded-xl bg-black/55 px-3 py-2 text-center text-xs text-white/80 backdrop-blur-md">
              {previewError}
            </p>
          )}
        </div>
        <button type="button" className="meeting-leave-btn mt-5" onClick={onLeave}>
          <PhoneOff className="h-4 w-4" />
          Leave
        </button>
      </div>
    </div>
  );
});

export const HostAdmitBar = memo(function HostAdmitBar() {
  const { queue, admit, reject, admitAll, canManage } = useWaitingRoom();
  if (!canManage || queue.length === 0) return null;

  const next = queue[0];
  if (!next) return null;

  return (
    <div className="meeting-admit-bar" role="status">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-white">{next.displayName} wants to join</p>
        <p className="text-xs text-white/50">
          {queue.length === 1 ? "Waiting for you" : `${queue.length} people waiting`}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <button type="button" className="meeting-admit-btn" onClick={() => admit(next.identity)}>
          <Check className="h-3.5 w-3.5" />
          Admit
        </button>
        <button type="button" className="meeting-deny-btn" onClick={() => reject(next.identity)} aria-label="Deny">
          <X className="h-3.5 w-3.5" />
        </button>
        {queue.length > 1 && (
          <button type="button" className="meeting-admit-btn" onClick={admitAll}>
            Admit all
          </button>
        )}
      </div>
    </div>
  );
});
