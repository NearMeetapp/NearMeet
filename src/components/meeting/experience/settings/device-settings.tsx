"use client";

import { memo } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

import { DeviceSelector } from "@/components/meeting/media/devices/device-selector";
import { Badge } from "@/components/ui/badge";
import { useDeviceStore } from "@/stores/device.store";

export const DeviceSettings = memo(function DeviceSettings() {
  const devices = useDeviceStore((s) => s.devices);
  const isRefreshing = useDeviceStore((s) => s.isRefreshing);

  const cameraDisconnected = devices.cameras.length === 0;
  const micDisconnected = devices.microphones.length === 0;
  const speakerDisconnected = devices.speakers.length === 0;

  return (
    <div className="space-y-4">
      {(cameraDisconnected || micDisconnected || speakerDisconnected) && (
        <div
          role="alert"
          className="flex gap-2 rounded-lg border border-destructive/50 bg-destructive/5 p-3 text-sm"
        >
          <AlertTriangle className="h-4 w-4 shrink-0 text-destructive" aria-hidden />
          <p>
            {cameraDisconnected && "Camera disconnected. "}
            {micDisconnected && "Microphone disconnected. "}
            {speakerDisconnected && "Speaker disconnected. "}
            Plug in a device or refresh the list.
          </p>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <Badge variant={cameraDisconnected ? "destructive" : "secondary"}>
          Camera {cameraDisconnected ? "offline" : "ready"}
        </Badge>
        <Badge variant={micDisconnected ? "destructive" : "secondary"}>
          Mic {micDisconnected ? "offline" : "ready"}
        </Badge>
        <Badge variant={speakerDisconnected ? "destructive" : "secondary"}>
          Speaker {speakerDisconnected ? "offline" : "ready"}
        </Badge>
        {isRefreshing && (
          <Badge variant="outline" className="gap-1">
            <RefreshCw className="h-3 w-3 animate-spin" aria-hidden />
            Refreshing
          </Badge>
        )}
      </div>

      <p className="text-xs text-muted-foreground">
        Device changes are detected automatically. Preferred devices are saved locally.
      </p>

      <DeviceSelector />
    </div>
  );
});
