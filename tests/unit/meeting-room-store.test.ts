import { describe, expect, it, beforeEach } from "vitest";

import { createMeetingRoomError, mapErrorToMeetingRoomError } from "@/lib/meeting-room/errors";
import { LOADING_STAGE_ORDER } from "@/types/meeting-room.types";
import { useMeetingRoomStore } from "@/stores/meeting-room.store";

describe("meeting-room store", () => {
  beforeEach(() => {
    useMeetingRoomStore.getState().reset();
  });

  it("stores meeting meta and connection state", () => {
    useMeetingRoomStore.getState().setMeetingMeta({
      meetingId: "id-1",
      meetingCode: "ABC12-DEFG",
      meetingTitle: "Standup",
      meetingStatus: "ACTIVE",
    });
    useMeetingRoomStore.getState().setConnectionState("connected");
    useMeetingRoomStore.getState().setJoinedAt(new Date().toISOString());

    const state = useMeetingRoomStore.getState();
    expect(state.meetingCode).toBe("ABC12-DEFG");
    expect(state.connectionState).toBe("connected");
    expect(state.joinedAt).toBeTruthy();
  });

  it("tracks loading stages in order", () => {
    expect(LOADING_STAGE_ORDER[0]).toBe("checking_meeting");
    expect(LOADING_STAGE_ORDER.at(-1)).toBe("connected");
  });

  it("resets reconnect state", () => {
    useMeetingRoomStore.getState().setReconnectAttempt(3);
    useMeetingRoomStore.getState().reset();
    expect(useMeetingRoomStore.getState().reconnectAttempt).toBe(0);
  });
});

describe("meeting-room errors", () => {
  it("maps wallet errors", () => {
    const err = mapErrorToMeetingRoomError(new Error("Wallet authentication required"));
    expect(err.code).toBe("WALLET_REQUIRED");
  });

  it("creates custom not found error", () => {
    const err = createMeetingRoomError("NOT_FOUND");
    expect(err.title).toContain("not found");
  });
});
