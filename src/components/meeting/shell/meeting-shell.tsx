"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { LiveKitRoom, RoomAudioRenderer } from "@livekit/components-react";
import "@livekit/components-styles";

import { MeetingBackground, MeetingWallpaper } from "@/components/meeting/background/meeting-background";
import { MeetingHeader } from "@/components/meeting/header/meeting-header";
import { MeetingLayout } from "@/components/meeting/layout/meeting-layout";
import { MeetingError } from "@/components/meeting/loading/meeting-error";
import { MeetingLoading } from "@/components/meeting/loading/meeting-loading";
import { MediaExperience } from "@/components/meeting/media/media-experience";
import { MeetingReconnectOverlay } from "@/components/meeting/shell/meeting-reconnect";
import { MeetingSidebar } from "@/components/meeting/sidebar/meeting-sidebar";
import { livekitPublicConfig } from "@/config/livekit";
import {
  useMeetingLifecycle,
  useReconnect,
  useRoomInitialization,
  useRoomStatus,
} from "@/hooks/meeting-room";
import { useAuth } from "@/hooks/use-auth";
import { useDeviceStore } from "@/stores/device.store";
import { useMeetingRoomStore } from "@/stores/meeting-room.store";
import type { MeetingRoomContext } from "@/types/meeting-room.types";

export interface MeetingShellProps {
  meetingIdParam: string;
}

function MeetingShellInner({ meetingIdParam }: MeetingShellProps) {
  const [context, setContext] = useState<MeetingRoomContext | null>(null);
  const [connect, setConnect] = useState(false);
  const initRef = useRef(false);
  const loadingStage = useMeetingRoomStore((s) => s.loadingStage);
  const error = useMeetingRoomStore((s) => s.error);
  const lifecycleState = useMeetingRoomStore((s) => s.lifecycleState);
  const { initialize, cancel } = useRoomInitialization(meetingIdParam);
  const { isLoading: authLoading } = useAuth();
  const { leaveMeeting } = useMeetingLifecycle();
  const { lifecycleState: status } = useRoomStatus();
  const audioEnabled = useDeviceStore((s) => s.isMicrophoneEnabled);
  const videoEnabled = useDeviceStore((s) => s.isCameraEnabled);

  const runInit = useCallback(async () => {
    const result = await initialize();
    if (result) {
      setContext(result);
      setConnect(true);
    }
  }, [initialize]);

  const { scheduleReconnect, manualReconnect, cancelReconnect } = useReconnect(() => {
    setConnect(true);
  });

  useEffect(() => {
    if (initRef.current || authLoading) return;
    initRef.current = true;
    void runInit();
  }, [runInit, authLoading]);

  const handleDisconnected = useCallback(() => {
    if (lifecycleState === "left" || lifecycleState === "ended") return;
    setConnect(false);
    scheduleReconnect();
  }, [lifecycleState, scheduleReconnect]);

  if (error) {
    return (
      <div className="flex min-h-dvh items-center justify-center p-6">
        <MeetingBackground />
        <MeetingError error={error} onRetry={() => void runInit()} />
      </div>
    );
  }

  if (!context || !connect) {
    return (
      <div className="flex min-h-dvh items-center justify-center p-6">
        <MeetingBackground />
        <MeetingLoading stage={loadingStage} onCancel={cancel} onRetry={() => void runInit()} />
      </div>
    );
  }

  const token = context.token;
  const serverUrl = token.serverUrl || livekitPublicConfig.wsUrl;

  return (
    <>
      <MeetingBackground />
      <LiveKitRoom
        token={token.token}
        serverUrl={serverUrl}
        connect={connect}
        audio={audioEnabled}
        video={videoEnabled}
        onDisconnected={handleDisconnected}
        onError={() => scheduleReconnect()}
        options={{
          disconnectOnPageLeave: true,
          adaptiveStream: true,
          dynacast: true,
        }}
      >
        <MeetingLayout
          header={<MeetingHeader />}
          sidebar={<MeetingSidebar />}
          footer={null}
        >
          <MeetingWallpaper />
          <MediaExperience onLeave={leaveMeeting} />
        </MeetingLayout>
        <RoomAudioRenderer />
      </LiveKitRoom>
      {status === "reconnecting" && (
        <MeetingReconnectOverlay
          onReconnect={manualReconnect}
          onCancel={() => {
            cancelReconnect();
            leaveMeeting();
          }}
        />
      )}
    </>
  );
}

export const MeetingShell = memo(MeetingShellInner);

export const MeetingShellLazy = dynamic(
  () => Promise.resolve({ default: MeetingShell }),
  { ssr: false, loading: () => <MeetingLoading stage="connecting" /> },
);
