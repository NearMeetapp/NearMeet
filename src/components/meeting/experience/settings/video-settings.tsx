"use client";

import { memo } from "react";

import { SettingsField } from "@/components/meeting/experience/settings/settings-field";
import { CameraPreview } from "@/components/meeting/media/devices/device-selector";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useMeetingSettings } from "@/hooks/meeting/experience/use-meeting-settings";
import { useMediaDevicesManager } from "@/hooks/meeting/media/use-media-devices";
import { useMediaStore } from "@/stores/media.store";
import { useSettingsStore } from "@/stores/settings.store";
import type { VideoQualityPreset } from "@/types/experience.types";

const QUALITY_OPTIONS: { value: VideoQualityPreset; label: string }[] = [
  { value: "auto", label: "Auto" },
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "hd", label: "HD" },
];

export const VideoSettings = memo(function VideoSettings() {
  const { syncMirrorToMedia, syncHdToMedia, patch } = useMeetingSettings();
  const mirrorVideo = useSettingsStore((s) => s.mirrorVideo);
  const hdVideo = useSettingsStore((s) => s.hdVideo);
  const videoQuality = useSettingsStore((s) => s.videoQuality);
  const autoVideoQuality = useSettingsStore((s) => s.autoVideoQuality);
  const frameRate = useSettingsStore((s) => s.frameRate);
  const cameraState = useMediaStore((s) => s.cameraState);
  const { selectedCameraId } = useMediaDevicesManager();

  const permissionStatus =
    cameraState === "enabled" ? "granted" : cameraState === "loading" ? "pending" : "unknown";

  return (
    <div className="space-y-4">
      <CameraPreview deviceId={selectedCameraId} mirror={mirrorVideo} />

      <SettingsField label="Mirror video" description="Flip your local preview horizontally">
        <Switch
          id="mirror-video"
          checked={mirrorVideo}
          onCheckedChange={syncMirrorToMedia}
          aria-label="Mirror video"
        />
      </SettingsField>

      <SettingsField label="HD video" description="Send higher resolution when available">
        <Switch
          id="hd-video"
          checked={hdVideo}
          onCheckedChange={syncHdToMedia}
          aria-label="HD video"
        />
      </SettingsField>

      <SettingsField label="Video quality">
        <Select value={videoQuality} onValueChange={(v) => patch({ videoQuality: v as VideoQualityPreset })}>
          <SelectTrigger className="w-32" aria-label="Video quality">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {QUALITY_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </SettingsField>

      <SettingsField label="Auto quality" description="Adapt quality to network conditions">
        <Switch
          checked={autoVideoQuality}
          onCheckedChange={(v) => patch({ autoVideoQuality: v })}
          aria-label="Auto video quality"
        />
      </SettingsField>

      <SettingsField label="Frame rate">
        <Select
          value={String(frameRate)}
          onValueChange={(v) => patch({ frameRate: Number(v) as 15 | 24 | 30 })}
        >
          <SelectTrigger className="w-24" aria-label="Frame rate">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {[15, 24, 30].map((fps) => (
              <SelectItem key={fps} value={String(fps)}>
                {fps} fps
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </SettingsField>

      <div className="rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
        <p className="font-medium text-foreground">Background effects</p>
        <p className="mt-1">Background blur and virtual backgrounds — coming in a future release.</p>
      </div>

      <div className="space-y-2 rounded-lg bg-muted/50 p-3">
        <p className="text-xs font-medium">Camera diagnostics</p>
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">Permission: {permissionStatus}</Badge>
          <Badge variant="outline">Resolution: {hdVideo ? "1280×720" : "640×360"}</Badge>
          <Badge variant="outline">FPS: {frameRate}</Badge>
        </div>
      </div>
    </div>
  );
});
