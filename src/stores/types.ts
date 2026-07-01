import type { ParticipantRole } from "@/types/meeting.types";

export type MeetingLayout = "grid" | "speaker";
export type MeetingRoomStatus = "idle" | "connecting" | "connected" | "reconnecting" | "ended";

export interface MeetingParticipantState {
  id: string;
  walletAddress: string;
  displayName: string;
  profileImage: string | null;
  role: ParticipantRole;
  isMuted: boolean;
  isCameraOff: boolean;
  isScreenSharing: boolean;
  isSpeaking: boolean;
}

export interface InAppNotification {
  id: string;
  type: "info" | "success" | "warning" | "error" | "meeting";
  title: string;
  message: string;
  read: boolean;
  createdAt: Date;
  href?: string;
}

export interface MeetingStore {
  meetingId: string | null;
  meetingCode: string | null;
  meetingName: string | null;
  isHost: boolean;
  status: MeetingRoomStatus;
  isRecording: boolean;
  isScreenSharing: boolean;
  layout: MeetingLayout;
  passwordRequired: boolean;
  lobbyEnabled: boolean;
  startedAt: Date | null;
  setMeeting: (
    payload: Partial<
      Omit<
        MeetingStore,
        "setMeeting" | "setStatus" | "setLayout" | "setRecording" | "setScreenSharing" | "reset"
      >
    >,
  ) => void;
  setStatus: (status: MeetingRoomStatus) => void;
  setLayout: (layout: MeetingLayout) => void;
  setRecording: (isRecording: boolean) => void;
  setScreenSharing: (isScreenSharing: boolean) => void;
  reset: () => void;
}

export interface ParticipantsStore {
  participants: MeetingParticipantState[];
  localParticipantId: string | null;
  raisedHands: Set<string>;
  activeSpeakerId: string | null;
  setParticipants: (participants: MeetingParticipantState[]) => void;
  upsertParticipant: (participant: MeetingParticipantState) => void;
  removeParticipant: (participantId: string) => void;
  setLocalParticipantId: (id: string | null) => void;
  toggleRaiseHand: (participantId: string) => void;
  setActiveSpeaker: (participantId: string | null) => void;
  reset: () => void;
  getParticipantById: (id: string) => MeetingParticipantState | undefined;
}

export interface DevicesStore {
  selectedCameraId: string | null;
  selectedMicrophoneId: string | null;
  selectedSpeakerId: string | null;
  isCameraEnabled: boolean;
  isMicrophoneEnabled: boolean;
  isBackgroundBlurEnabled: boolean;
  availableDevices: {
    cameras: MediaDeviceInfo[];
    microphones: MediaDeviceInfo[];
    speakers: MediaDeviceInfo[];
  };
  setSelectedCamera: (deviceId: string | null) => void;
  setSelectedMicrophone: (deviceId: string | null) => void;
  setSelectedSpeaker: (deviceId: string | null) => void;
  setCameraEnabled: (enabled: boolean) => void;
  setMicrophoneEnabled: (enabled: boolean) => void;
  setBackgroundBlur: (enabled: boolean) => void;
  setAvailableDevices: (devices: DevicesStore["availableDevices"]) => void;
  reset: () => void;
}

export interface NotificationsStore {
  notifications: InAppNotification[];
  unreadCount: number;
  addNotification: (notification: Omit<InAppNotification, "id" | "createdAt" | "read">) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;
}

export type ModalType = "settings" | "invite" | "devices" | "recording" | null;

export interface UIStore {
  sidebarCollapsed: boolean;
  chatOpen: boolean;
  participantsPanelOpen: boolean;
  settingsModalOpen: boolean;
  inviteModalOpen: boolean;
  reactionsPanelOpen: boolean;
  isFullscreen: boolean;
  activeModal: ModalType;
  toggleSidebar: () => void;
  setChatOpen: (open: boolean) => void;
  setParticipantsPanelOpen: (open: boolean) => void;
  setSettingsModalOpen: (open: boolean) => void;
  setInviteModalOpen: (open: boolean) => void;
  setReactionsPanelOpen: (open: boolean) => void;
  setFullscreen: (fullscreen: boolean) => void;
  setActiveModal: (modal: ModalType) => void;
  closeAllPanels: () => void;
}
