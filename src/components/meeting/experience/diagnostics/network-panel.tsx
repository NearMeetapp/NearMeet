"use client";

import { memo } from "react";

import { useDiagnosticsStore } from "@/stores/diagnostics.store";

function MetricRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-1 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-mono text-xs">{value}</span>
    </div>
  );
}

export const NetworkPanel = memo(function NetworkPanel() {
  const snapshot = useDiagnosticsStore((s) => s.snapshot);

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Real-time connection metrics from LiveKit. Updated every 5 seconds.
      </p>
      <div className="rounded-lg border bg-muted/30 p-4">
        <MetricRow label="Latency" value={snapshot.latencyMs != null ? `${snapshot.latencyMs} ms` : "—"} />
        <MetricRow label="Packet loss" value={snapshot.packetLoss != null ? `${snapshot.packetLoss}%` : "—"} />
        <MetricRow label="Jitter" value={snapshot.jitterMs != null ? `${snapshot.jitterMs} ms` : "—"} />
        <MetricRow label="Download" value={snapshot.downloadKbps != null ? `${snapshot.downloadKbps} kbps` : "—"} />
        <MetricRow label="Upload" value={snapshot.uploadKbps != null ? `${snapshot.uploadKbps} kbps` : "—"} />
        <MetricRow label="Reconnects" value={String(snapshot.reconnectCount)} />
        <MetricRow label="ICE state" value={snapshot.iceState ?? "—"} />
        <MetricRow label="Region" value={snapshot.region ?? "—"} />
        <MetricRow label="Server" value={snapshot.serverUrl ?? "—"} />
        <MetricRow label="LiveKit status" value="Connected" />
      </div>
    </div>
  );
});
