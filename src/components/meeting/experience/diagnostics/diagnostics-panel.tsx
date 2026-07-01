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

export const DiagnosticsPanel = memo(function DiagnosticsPanel() {
  const snapshot = useDiagnosticsStore((s) => s.snapshot);

  return (
    <div className="space-y-2 rounded-lg border bg-muted/30 p-4 text-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Developer diagnostics
      </p>
      <MetricRow label="FPS" value={snapshot.fps != null ? String(snapshot.fps) : "—"} />
      <MetricRow label="Memory" value="—" />
      <MetricRow label="CPU" value="—" />
      <MetricRow label="Video bitrate" value={snapshot.downloadKbps != null ? `${snapshot.downloadKbps} kbps` : "—"} />
      <MetricRow label="Track count" value={String(snapshot.trackCount)} />
      <MetricRow label="Participants" value={String(snapshot.participantCount)} />
      <MetricRow label="Network quality" value={snapshot.latencyMs != null && snapshot.latencyMs > 300 ? "Poor" : "Good"} />
      <p className="pt-2 text-xs text-muted-foreground">
        Last updated {new Date(snapshot.updatedAt).toLocaleTimeString()}
      </p>
    </div>
  );
});
