import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { MeetingLayout, MeetingStore } from "./types";

const initialState = {
  meetingId: null,
  meetingCode: null,
  meetingName: null,
  isHost: false,
  status: "idle" as const,
  isRecording: false,
  isScreenSharing: false,
  layout: "grid" as MeetingLayout,
  passwordRequired: false,
  lobbyEnabled: false,
  startedAt: null,
};

export const useMeetingStore = create<MeetingStore>()(
  devtools(
    (set) => ({
      ...initialState,

      setMeeting: (payload) =>
        set(
          (state) => ({
            ...state,
            ...payload,
          }),
          false,
          "meeting/setMeeting",
        ),

      setStatus: (status) => set({ status }, false, "meeting/setStatus"),

      setLayout: (layout) => set({ layout }, false, "meeting/setLayout"),

      setRecording: (isRecording) => set({ isRecording }, false, "meeting/setRecording"),

      setScreenSharing: (isScreenSharing) =>
        set({ isScreenSharing }, false, "meeting/setScreenSharing"),

      reset: () => set(initialState, false, "meeting/reset"),
    }),
    { name: "MeetingStore" },
  ),
);
