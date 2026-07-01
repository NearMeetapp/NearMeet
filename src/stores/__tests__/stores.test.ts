import { describe, expect, it, beforeEach } from "vitest";
import { resetMeetingSession, useMeetingRoomStore, useMeetingStore, useUIStore } from "@/stores";

describe("meeting store", () => {
  beforeEach(() => {
    useMeetingStore.getState().reset();
  });

  it("sets meeting state", () => {
    useMeetingStore.getState().setMeeting({
      meetingCode: "ABC12-DEF3",
      meetingName: "Team Standup",
      isHost: true,
    });

    const state = useMeetingStore.getState();
    expect(state.meetingCode).toBe("ABC12-DEF3");
    expect(state.meetingName).toBe("Team Standup");
    expect(state.isHost).toBe(true);
  });

  it("resets to initial state", () => {
    useMeetingStore.getState().setMeeting({ meetingCode: "TEST1-CODE" });
    useMeetingStore.getState().reset();
    expect(useMeetingStore.getState().meetingCode).toBeNull();
  });

  it("resetMeetingSession clears room store", () => {
    useMeetingRoomStore.getState().setMeetingMeta({
      meetingId: "1",
      meetingCode: "ABC12-DEFG",
      meetingTitle: "Test",
    });
    resetMeetingSession();
    expect(useMeetingRoomStore.getState().meetingId).toBeNull();
  });
});

describe("ui store", () => {
  beforeEach(() => {
    useUIStore.getState().closeAllPanels();
  });

  it("toggles chat panel", () => {
    useUIStore.getState().setChatOpen(true);
    expect(useUIStore.getState().chatOpen).toBe(true);
  });
});
