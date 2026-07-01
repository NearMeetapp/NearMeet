import { describe, expect, it, beforeEach } from "vitest";

import { useSettingsStore } from "@/stores/settings.store";
import { useRecordingStore } from "@/stores/recording.store";
import { useShortcutStore } from "@/stores/shortcut.store";
import { usePipStore } from "@/stores/pip.store";
import { useDiagnosticsStore } from "@/stores/diagnostics.store";
import { MEETING_SHORTCUTS, formatShortcutKeys } from "@/utils/experience/keyboard-shortcuts";
import { detectBrowserSupport, isFullscreenSupported, isPictureInPictureSupported } from "@/utils/experience/browser-support";
import { formatRecordingDuration } from "@/utils/experience/recording-format";

describe("settings store", () => {
  beforeEach(() => useSettingsStore.getState().reset());

  it("persists preference patches", () => {
    useSettingsStore.getState().patch({ mirrorVideo: false, hdVideo: false });
    expect(useSettingsStore.getState().mirrorVideo).toBe(false);
    expect(useSettingsStore.getState().hdVideo).toBe(false);
  });

  it("opens settings dialog with tab", () => {
    useSettingsStore.getState().setActiveTab("video");
    expect(useSettingsStore.getState().isOpen).toBe(true);
    expect(useSettingsStore.getState().activeTab).toBe("video");
  });
});

describe("recording store", () => {
  beforeEach(() => useRecordingStore.getState().reset());

  it("tracks recording duration from startedAt", () => {
    const started = new Date(Date.now() - 65_000).toISOString();
    useRecordingStore.getState().setStatus("recording");
    useRecordingStore.getState().setRecordingMeta({ startedAt: started, egressId: "e1", recordingId: "r1" });
    useRecordingStore.getState().tickDuration();
    expect(useRecordingStore.getState().durationSecs).toBeGreaterThanOrEqual(64);
  });

  it("transitions through statuses", () => {
    useRecordingStore.getState().setStatus("starting");
    useRecordingStore.getState().setStatus("recording");
    expect(useRecordingStore.getState().status).toBe("recording");
  });
});

describe("shortcut store", () => {
  beforeEach(() => useShortcutStore.getState().reset());

  it("toggles help dialog", () => {
    useShortcutStore.getState().setHelpOpen(true);
    expect(useShortcutStore.getState().helpOpen).toBe(true);
  });
});

describe("pip store", () => {
  beforeEach(() => usePipStore.getState().reset());

  it("tracks active state", () => {
    usePipStore.getState().setActive(true);
    expect(usePipStore.getState().isActive).toBe(true);
  });
});

describe("diagnostics store", () => {
  beforeEach(() => useDiagnosticsStore.getState().reset());

  it("merges snapshot patches", () => {
    useDiagnosticsStore.getState().setSnapshot({ latencyMs: 120, packetLoss: 1 });
    expect(useDiagnosticsStore.getState().snapshot.latencyMs).toBe(120);
    expect(useDiagnosticsStore.getState().snapshot.updatedAt).toBeTruthy();
  });

  it("stores quality issues", () => {
    useDiagnosticsStore.getState().setQualityIssues([
      { id: "latency", severity: "warning", message: "High latency" },
    ]);
    expect(useDiagnosticsStore.getState().qualityIssues).toHaveLength(1);
  });
});

describe("keyboard shortcuts utils", () => {
  it("defines all meeting shortcuts", () => {
    expect(MEETING_SHORTCUTS.length).toBeGreaterThanOrEqual(8);
    expect(MEETING_SHORTCUTS.find((s) => s.id === "toggle-mic")?.keys).toBe("M");
  });

  it("formats shortcut keys", () => {
    expect(formatShortcutKeys("Ctrl+Shift+R")).toContain("⇧");
  });
});

describe("browser support utils", () => {
  it("detects browser info", () => {
    const info = detectBrowserSupport();
    expect(info).toHaveProperty("browser");
    expect(info).toHaveProperty("warnings");
  });

  it("checks feature APIs", () => {
    expect(typeof isPictureInPictureSupported()).toBe("boolean");
    expect(typeof isFullscreenSupported()).toBe("boolean");
  });
});

describe("formatRecordingDuration", () => {
  it("formats mm:ss", () => {
    expect(formatRecordingDuration(0)).toBe("0:00");
    expect(formatRecordingDuration(125)).toBe("2:05");
  });
});
