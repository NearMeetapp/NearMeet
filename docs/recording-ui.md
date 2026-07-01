# Recording UI (Step 11D)

Client-only recording UI wired to existing Step 10 server actions. No new backend.

## Actions

- `startLiveKitRecordingAction({ meetingId, mode: "composite" })`
- `stopLiveKitRecordingAction({ meetingId, egressId })`

## State

`recording.store.ts`:

| Field | Description |
|-------|-------------|
| `status` | idle → starting → recording → stopping → processing → completed / failed |
| `egressId` | LiveKit egress ID for stop |
| `durationSecs` | Ticked while recording |

## Components

- `ExperienceRecordingIndicator` — header badge when active
- `RecordingBanner` — top banner with duration
- `RecordingPanel` — host controls in Settings → General

## Host only

`useRecording().canRecord` requires `isHost` and `featureFlags.recording`.

## Shortcut

`Ctrl+Shift+R` toggles recording (host).

## Confirmation

Stop recording shows an `AlertDialog` before calling stop.

## History

Placeholder section in `RecordingPanel` for future listing.
