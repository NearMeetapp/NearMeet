import { describe, expect, it, beforeEach } from "vitest";

import { useMediaStore } from "@/stores/media.store";
import { useParticipantGridStore } from "@/stores/participant-grid.store";
import { useDeviceStore } from "@/stores/device.store";
import { useScreenShareStore } from "@/stores/screen-share.store";

describe("media store", () => {
  beforeEach(() => {
    useMediaStore.getState().reset();
  });

  it("tracks camera and mic state", () => {
    useMediaStore.getState().setCameraState("enabled");
    useMediaStore.getState().setMicState("disabled");
    expect(useMediaStore.getState().cameraState).toBe("enabled");
    expect(useMediaStore.getState().micState).toBe("disabled");
  });

  it("stores media errors", () => {
    useMediaStore.getState().setCameraError({
      code: "permission_denied",
      message: "Denied",
      recoverable: true,
    });
    expect(useMediaStore.getState().cameraError?.code).toBe("permission_denied");
  });
});

describe("participant grid store", () => {
  beforeEach(() => {
    useParticipantGridStore.getState().reset();
  });

  it("switches layout mode", () => {
    useParticipantGridStore.getState().setLayoutMode("speaker");
    expect(useParticipantGridStore.getState().layoutMode).toBe("speaker");
  });

  it("pins participants", () => {
    useParticipantGridStore.getState().pinParticipant("user-1");
    expect(useParticipantGridStore.getState().pinnedParticipantId).toBe("user-1");
    useParticipantGridStore.getState().pinParticipant(null);
    expect(useParticipantGridStore.getState().pinnedParticipantId).toBeNull();
  });

  it("tracks active speaker history", () => {
    useParticipantGridStore.getState().setActiveSpeaker("a");
    useParticipantGridStore.getState().setActiveSpeaker("b");
    expect(useParticipantGridStore.getState().lastSpeakerId).toBe("a");
    expect(useParticipantGridStore.getState().speakerHistory[0]).toBe("b");
  });
});

describe("device store", () => {
  beforeEach(() => {
    useDeviceStore.getState().reset();
  });

  it("persists device selection in memory", () => {
    useDeviceStore.getState().setSelectedCamera("cam-1");
    useDeviceStore.getState().setSelectedMicrophone("mic-1");
    expect(useDeviceStore.getState().selectedCameraId).toBe("cam-1");
    expect(useDeviceStore.getState().selectedMicrophoneId).toBe("mic-1");
  });
});

describe("screen share store", () => {
  beforeEach(() => {
    useScreenShareStore.getState().reset();
  });

  it("tracks sharing state", () => {
    useScreenShareStore.getState().setSharing(true);
    useScreenShareStore.getState().setPresenter("local");
    expect(useScreenShareStore.getState().isSharing).toBe(true);
    expect(useScreenShareStore.getState().presenterIdentity).toBe("local");
  });
});
