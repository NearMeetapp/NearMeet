import { describe, expect, it, vi } from "vitest";

vi.mock("@livekit/components-react", () => ({
  useTrackToggle: vi.fn(() => ({ buttonProps: { onClick: vi.fn() }, enabled: false, pending: false })),
  useLocalParticipant: vi.fn(() => ({ localParticipant: null })),
  useParticipants: vi.fn(() => []),
  useSpeakingParticipants: vi.fn(() => []),
  useConnectionState: vi.fn(() => "connected"),
  useRoomContext: vi.fn(() => null),
  useIsMuted: vi.fn(() => false),
  useIsSpeaking: vi.fn(() => false),
  useParticipantInfo: vi.fn(() => ({ name: "Test" })),
  useConnectionQualityIndicator: vi.fn(() => ({ quality: "good" })),
  useTracks: vi.fn(() => []),
  VideoTrack: vi.fn(() => null),
}));

describe("media experience integration contract", () => {
  it("exports media hooks from meeting media module", async () => {
    const hooks = await import("@/hooks/meeting/media");
    expect(hooks.useCamera).toBeDefined();
    expect(hooks.useMicrophone).toBeDefined();
    expect(hooks.useScreenShare).toBeDefined();
    expect(hooks.useVideoLayout).toBeDefined();
  });

  it("exports media components", async () => {
    const components = await import("@/components/meeting/media");
    expect(components.MediaExperience).toBeDefined();
    expect(components.ParticipantGrid).toBeDefined();
    expect(components.LayoutSwitcher).toBeDefined();
  }, 30000);

  it("resetMeetingSession clears media stores", async () => {
    const { resetMeetingSession, useMediaStore, useParticipantGridStore } = await import("@/stores");
    useMediaStore.getState().setCameraState("enabled");
    useParticipantGridStore.getState().pinParticipant("x");
    resetMeetingSession();
    expect(useMediaStore.getState().cameraState).toBe("disabled");
    expect(useParticipantGridStore.getState().pinnedParticipantId).toBeNull();
  });
});
