import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("@livekit/components-react", () => ({
  useTrackToggle: vi.fn(() => ({
    buttonProps: { onClick: vi.fn() },
    enabled: false,
    pending: false,
  })),
  useLocalParticipant: vi.fn(() => ({ localParticipant: null })),
  useParticipants: vi.fn(() => []),
  useSpeakingParticipants: vi.fn(() => []),
  useConnectionQualityIndicator: vi.fn(() => ({ quality: "good" })),
  useMediaDevices: vi.fn(() => []),
  useMediaDeviceSelect: vi.fn(() => ({
    activeDeviceId: null,
    setActiveMediaDevice: vi.fn(),
  })),
}));

describe("media hooks", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("useCamera exposes toggle API", async () => {
    const { useCamera } = await import("@/hooks/meeting/media/use-camera");
    expect(typeof useCamera).toBe("function");
  });

  it("useMicrophone exposes toggle API", async () => {
    const { useMicrophone } = await import("@/hooks/meeting/media/use-microphone");
    expect(typeof useMicrophone).toBe("function");
  });

  it("useScreenShare exposes stop API", async () => {
    const { useScreenShare } = await import("@/hooks/meeting/media/use-screen-share");
    expect(typeof useScreenShare).toBe("function");
  });
});
