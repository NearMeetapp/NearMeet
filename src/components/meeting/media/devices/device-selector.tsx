"use client";

import { memo, useEffect, useRef } from "react";
import { createLocalVideoTrack } from "livekit-client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useMediaDevicesManager } from "@/hooks/meeting/media/use-media-devices";
import { cn } from "@/lib/utils";

export interface DeviceSelectorProps {
  className?: string;
}

export const DeviceSelector = memo(function DeviceSelector({ className }: DeviceSelectorProps) {
  const {
    cameras,
    microphones,
    speakers,
    selectedCameraId,
    selectedMicrophoneId,
    selectedSpeakerId,
    switchCamera,
    switchMicrophone,
    setSelectedSpeaker,
    refreshDevices,
  } = useMediaDevicesManager();

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="space-y-1">
        <label className="text-xs font-medium text-muted-foreground">Camera</label>
        <Select value={selectedCameraId ?? undefined} onValueChange={(v) => void switchCamera(v)}>
          <SelectTrigger aria-label="Select camera">
            <SelectValue placeholder="Default camera" />
          </SelectTrigger>
          <SelectContent>
            {cameras.map((d) => (
              <SelectItem key={d.deviceId} value={d.deviceId}>
                {d.label || `Camera ${d.deviceId.slice(0, 6)}`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <label className="text-xs font-medium text-muted-foreground">Microphone</label>
        <Select
          value={selectedMicrophoneId ?? undefined}
          onValueChange={(v) => void switchMicrophone(v)}
        >
          <SelectTrigger aria-label="Select microphone">
            <SelectValue placeholder="Default microphone" />
          </SelectTrigger>
          <SelectContent>
            {microphones.map((d) => (
              <SelectItem key={d.deviceId} value={d.deviceId}>
                {d.label || `Mic ${d.deviceId.slice(0, 6)}`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <label className="text-xs font-medium text-muted-foreground">Speaker</label>
        <Select value={selectedSpeakerId ?? undefined} onValueChange={setSelectedSpeaker}>
          <SelectTrigger aria-label="Select speaker">
            <SelectValue placeholder="Default speaker" />
          </SelectTrigger>
          <SelectContent>
            {speakers.map((d) => (
              <SelectItem key={d.deviceId} value={d.deviceId}>
                {d.label || `Speaker ${d.deviceId.slice(0, 6)}`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Button type="button" variant="outline" size="sm" onClick={() => void refreshDevices()}>
        Refresh devices
      </Button>
    </div>
  );
});

export interface CameraPreviewProps {
  deviceId?: string | null;
  mirror?: boolean;
  className?: string;
}

export const CameraPreview = memo(function CameraPreview({
  deviceId,
  mirror = true,
  className,
}: CameraPreviewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    let track: Awaited<ReturnType<typeof createLocalVideoTrack>> | null = null;
    let active = true;

    void createLocalVideoTrack({ deviceId: deviceId ?? undefined })
      .then((t) => {
        if (!active) {
          t.stop();
          return;
        }
        track = t;
        const el = videoRef.current;
        if (el) t.attach(el);
      })
      .catch(() => undefined);

    return () => {
      active = false;
      track?.stop();
    };
  }, [deviceId]);

  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted
      className={cn(
        "aspect-video w-full rounded-lg bg-black object-cover",
        mirror && "scale-x-[-1]",
        className,
      )}
      aria-label="Camera preview"
    />
  );
});
