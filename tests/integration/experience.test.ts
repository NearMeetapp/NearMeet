import { describe, expect, it, beforeEach } from "vitest";

import { useSettingsStore } from "@/stores/settings.store";
import { useRecordingStore } from "@/stores/recording.store";
import { useShortcutStore } from "@/stores/shortcut.store";
import { resetMeetingSession } from "@/stores";

describe("experience integration", () => {
  beforeEach(() => {
    useSettingsStore.getState().reset();
    useRecordingStore.getState().reset();
    useShortcutStore.getState().reset();
  });

  it("settings persistence survives patch and dialog state resets on session end", () => {
    useSettingsStore.getState().patch({ mirrorVideo: false, noiseSuppression: false });
    useSettingsStore.getState().setOpen(true);
    expect(useSettingsStore.getState().mirrorVideo).toBe(false);

    resetMeetingSession();
    expect(useSettingsStore.getState().isOpen).toBe(false);
    expect(useSettingsStore.getState().mirrorVideo).toBe(false);
  });

  it("recording flow state transitions", () => {
    useRecordingStore.getState().setStatus("starting");
    useRecordingStore.getState().setRecordingMeta({
      egressId: "eg-1",
      recordingId: "rec-1",
      startedAt: new Date().toISOString(),
    });
    useRecordingStore.getState().setStatus("recording");
    expect(useRecordingStore.getState().status).toBe("recording");

    useRecordingStore.getState().setStatus("stopping");
    useRecordingStore.getState().setStatus("processing");
    expect(useRecordingStore.getState().status).toBe("processing");
  });

  it("exports experience hooks and components", async () => {
    const hooks = await import("@/hooks/meeting/experience");
    expect(hooks.useMeetingSettings).toBeDefined();
    expect(hooks.useKeyboardShortcuts).toBeDefined();
    expect(hooks.usePictureInPicture).toBeDefined();

    const components = await import("@/components/meeting/experience");
    expect(components.SettingsDialog).toBeDefined();
    expect(components.RecordingBanner).toBeDefined();
    expect(components.ShortcutDialog).toBeDefined();
  }, 30000);

  it("PiP and fullscreen utilities report boolean support", async () => {
    const { isPictureInPictureSupported, isFullscreenSupported } = await import(
      "@/utils/experience/browser-support"
    );
    expect(typeof isPictureInPictureSupported()).toBe("boolean");
    expect(typeof isFullscreenSupported()).toBe("boolean");
  });

  it("keyboard shortcut definitions include recording", async () => {
    const { MEETING_SHORTCUTS } = await import("@/utils/experience/keyboard-shortcuts");
    expect(MEETING_SHORTCUTS.some((s) => s.id === "recording")).toBe(true);
  });
});
