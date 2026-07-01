import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { MeetingParticipantState, ParticipantsStore } from "./types";

const initialState = {
  participants: [] as MeetingParticipantState[],
  localParticipantId: null as string | null,
  raisedHands: new Set<string>(),
  activeSpeakerId: null as string | null,
};

export const useParticipantsStore = create<ParticipantsStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      setParticipants: (participants) =>
        set({ participants }, false, "participants/setParticipants"),

      upsertParticipant: (participant) =>
        set(
          (state) => {
            const index = state.participants.findIndex((p) => p.id === participant.id);
            if (index === -1) {
              return { participants: [...state.participants, participant] };
            }
            const next = [...state.participants];
            next[index] = { ...next[index]!, ...participant };
            return { participants: next };
          },
          false,
          "participants/upsertParticipant",
        ),

      removeParticipant: (participantId) =>
        set(
          (state) => ({
            participants: state.participants.filter((p) => p.id !== participantId),
            raisedHands: new Set([...state.raisedHands].filter((id) => id !== participantId)),
            activeSpeakerId: state.activeSpeakerId === participantId ? null : state.activeSpeakerId,
          }),
          false,
          "participants/removeParticipant",
        ),

      setLocalParticipantId: (localParticipantId) =>
        set({ localParticipantId }, false, "participants/setLocalParticipantId"),

      toggleRaiseHand: (participantId) =>
        set(
          (state) => {
            const raisedHands = new Set(state.raisedHands);
            if (raisedHands.has(participantId)) {
              raisedHands.delete(participantId);
            } else {
              raisedHands.add(participantId);
            }
            return { raisedHands };
          },
          false,
          "participants/toggleRaiseHand",
        ),

      setActiveSpeaker: (activeSpeakerId) =>
        set({ activeSpeakerId }, false, "participants/setActiveSpeaker"),

      reset: () =>
        set(
          {
            participants: [],
            localParticipantId: null,
            raisedHands: new Set(),
            activeSpeakerId: null,
          },
          false,
          "participants/reset",
        ),

      getParticipantById: (id) => get().participants.find((p) => p.id === id),
    }),
    { name: "ParticipantsStore" },
  ),
);
