# Meeting Diagnostics

## Network panel

`NetworkPanel` (Settings → Connection) reads `diagnostics.store.snapshot`:

- Latency, packet loss, jitter
- Download/upload bitrate
- Reconnect count, ICE state
- Region, server URL, LiveKit status

Updated every 5s by `useMeetingDiagnostics()`.

## Performance panel

`DiagnosticsPanel` — developer-oriented FPS/memory/CPU placeholders plus track and participant counts.

## Quality card

`MeetingQualityCard` surfaces issues from `qualityIssues`:

- High latency / packet loss
- Mic/camera off
- Reconnecting state

Includes recommendations where applicable.

## Hook

```ts
const { snapshot, qualityIssues } = useMeetingDiagnostics();
const info = useMeetingInfo();
```

## Store

`diagnostics.store.ts` — snapshot merge, quality issues, optional panel open flag.
