# Video System

NearMeet Step 11B delivers camera publishing, preview, and tile rendering on top of LiveKit.

## Architecture

- **Hooks:** `useCamera()` wraps LiveKit `useTrackToggle` for `Track.Source.Camera`
- **Store:** `media.store.ts` — mirror, HD preference, camera state, errors
- **Components:** `VideoTile`, `VideoPlaceholder`, `CameraPreview`, `MediaLoading`

## Features

| Feature | Implementation |
|---------|----------------|
| Enable / disable camera | `useCamera().toggle()` |
| Mirror local video | `media.store` `mirrorLocal` |
| HD / adaptive stream | LiveKit room `adaptiveStream` + capture resolution |
| Permission denied | `MediaErrorCard` + `PermissionDialog` |
| Avatar fallback | `VideoPlaceholder` with wallet-colored initials |

## Usage

Camera controls live in the meeting footer. Tiles render via `ParticipantTile` → `VideoTile`.

## Performance

- Tiles are memoized with `React.memo`
- `VideoTrack` uses LiveKit adaptive subscriptions when room options enable `adaptiveStream` and `dynacast`
