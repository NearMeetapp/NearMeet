import { create } from "zustand";
import { devtools } from "zustand/middleware";

import type {
  MeetingConnectionState,
  MeetingLayoutMode,
  MeetingLifecycleState,
  MeetingLoadingStage,
  MeetingRoomError,
  NetworkMetrics,
} from "@/types/meeting-room.types";
import type { SidebarTab } from "@/types/collaboration.types";

export interface MeetingRoomStore {
  meetingId: string | null;
  meetingCode: string | null;
  meetingTitle: string | null;
  roomSid: string | null;
  connectionState: MeetingConnectionState;
  lifecycleState: MeetingLifecycleState;
  meetingStatus: string | null;
  joinedAt: string | null;
  durationSecs: number;
  layoutMode: MeetingLayoutMode;
  fullscreen: boolean;
  pip: boolean;
  sidebarOpen: boolean;
  sidebarTab: SidebarTab;
  headerVisible: boolean;
  footerVisible: boolean;
  loadingStage: MeetingLoadingStage | null;
  networkQuality: NetworkMetrics["quality"];
  networkMetrics: NetworkMetrics;
  activeSpeakerId: string | null;
  selectedParticipantId: string | null;
  participantCount: number;
  isLocked: boolean;
  isLive: boolean;
  error: MeetingRoomError | null;
  reconnectAttempt: number;
  reconnectCountdown: number | null;
  setMeetingMeta: (payload: {
    meetingId: string;
    meetingCode: string;
    meetingTitle: string;
    meetingStatus?: string;
    roomSid?: string | null;
    isLocked?: boolean;
  }) => void;
  setConnectionState: (state: MeetingConnectionState) => void;
  setLifecycleState: (state: MeetingLifecycleState) => void;
  setLoadingStage: (stage: MeetingLoadingStage | null) => void;
  setJoinedAt: (joinedAt: string | null) => void;
  tickDuration: () => void;
  setLayoutMode: (mode: MeetingLayoutMode) => void;
  setFullscreen: (fullscreen: boolean) => void;
  setPip: (pip: boolean) => void;
  setSidebarOpen: (open: boolean) => void;
  setSidebarTab: (tab: SidebarTab) => void;
  setHeaderVisible: (visible: boolean) => void;
  setFooterVisible: (visible: boolean) => void;
  setNetworkMetrics: (metrics: Partial<NetworkMetrics>) => void;
  setActiveSpeaker: (id: string | null) => void;
  setSelectedParticipant: (id: string | null) => void;
  setParticipantCount: (count: number) => void;
  setIsLive: (live: boolean) => void;
  setError: (error: MeetingRoomError | null) => void;
  setReconnectAttempt: (attempt: number) => void;
  setReconnectCountdown: (seconds: number | null) => void;
  reset: () => void;
}

const initialNetwork: NetworkMetrics = {
  latencyMs: null,
  packetLoss: null,
  jitterMs: null,
  bitrateKbps: null,
  quality: "unknown",
};

const initialState = {
  meetingId: null,
  meetingCode: null,
  meetingTitle: null,
  roomSid: null,
  connectionState: "disconnected" as MeetingConnectionState,
  lifecycleState: "initialize" as MeetingLifecycleState,
  meetingStatus: null,
  joinedAt: null,
  durationSecs: 0,
  layoutMode: "grid" as MeetingLayoutMode,
  fullscreen: false,
  pip: false,
  sidebarOpen: false,
  sidebarTab: "participants" as SidebarTab,
  headerVisible: true,
  footerVisible: true,
  loadingStage: null as MeetingLoadingStage | null,
  networkQuality: "unknown" as NetworkMetrics["quality"],
  networkMetrics: initialNetwork,
  activeSpeakerId: null,
  selectedParticipantId: null,
  participantCount: 0,
  isLocked: false,
  isLive: false,
  error: null,
  reconnectAttempt: 0,
  reconnectCountdown: null,
};

export const useMeetingRoomStore = create<MeetingRoomStore>()(
  devtools(
    (set) => ({
      ...initialState,

      setMeetingMeta: (payload) =>
        set(
          {
            meetingId: payload.meetingId,
            meetingCode: payload.meetingCode,
            meetingTitle: payload.meetingTitle,
            meetingStatus: payload.meetingStatus ?? null,
            roomSid: payload.roomSid ?? null,
            isLocked: payload.isLocked ?? false,
          },
          false,
          "meetingRoom/setMeetingMeta",
        ),

      setConnectionState: (connectionState) =>
        set({ connectionState }, false, "meetingRoom/setConnectionState"),

      setLifecycleState: (lifecycleState) =>
        set({ lifecycleState }, false, "meetingRoom/setLifecycleState"),

      setLoadingStage: (loadingStage) =>
        set({ loadingStage }, false, "meetingRoom/setLoadingStage"),

      setJoinedAt: (joinedAt) => set({ joinedAt }, false, "meetingRoom/setJoinedAt"),

      tickDuration: () =>
        set(
          (state) => ({
            durationSecs: state.joinedAt
              ? Math.max(0, Math.floor((Date.now() - new Date(state.joinedAt).getTime()) / 1000))
              : state.durationSecs,
          }),
          false,
          "meetingRoom/tickDuration",
        ),

      setLayoutMode: (layoutMode) => set({ layoutMode }, false, "meetingRoom/setLayoutMode"),

      setFullscreen: (fullscreen) => set({ fullscreen }, false, "meetingRoom/setFullscreen"),

      setPip: (pip) => set({ pip }, false, "meetingRoom/setPip"),

      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }, false, "meetingRoom/setSidebarOpen"),

      setSidebarTab: (sidebarTab) =>
        set({ sidebarTab, sidebarOpen: true }, false, "meetingRoom/setSidebarTab"),

      setHeaderVisible: (headerVisible) =>
        set({ headerVisible }, false, "meetingRoom/setHeaderVisible"),

      setFooterVisible: (footerVisible) =>
        set({ footerVisible }, false, "meetingRoom/setFooterVisible"),

      setNetworkMetrics: (metrics) =>
        set(
          (state) => ({
            networkMetrics: { ...state.networkMetrics, ...metrics },
            networkQuality: metrics.quality ?? state.networkQuality,
          }),
          false,
          "meetingRoom/setNetworkMetrics",
        ),

      setActiveSpeaker: (activeSpeakerId) =>
        set({ activeSpeakerId }, false, "meetingRoom/setActiveSpeaker"),

      setSelectedParticipant: (selectedParticipantId) =>
        set({ selectedParticipantId }, false, "meetingRoom/setSelectedParticipant"),

      setParticipantCount: (participantCount) =>
        set({ participantCount }, false, "meetingRoom/setParticipantCount"),

      setIsLive: (isLive) => set({ isLive }, false, "meetingRoom/setIsLive"),

      setError: (error) => set({ error }, false, "meetingRoom/setError"),

      setReconnectAttempt: (reconnectAttempt) =>
        set({ reconnectAttempt }, false, "meetingRoom/setReconnectAttempt"),

      setReconnectCountdown: (reconnectCountdown) =>
        set({ reconnectCountdown }, false, "meetingRoom/setReconnectCountdown"),

      reset: () => set({ ...initialState, networkMetrics: { ...initialNetwork } }, false, "meetingRoom/reset"),
    }),
    { name: "MeetingRoomStore" },
  ),
);
