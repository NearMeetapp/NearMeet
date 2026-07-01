# Meeting Room Foundation (Step 11A)

Production-ready Google Meet–style meeting shell without media tiles.

## Route

`/meeting/[meetingId]` — accepts meeting code (e.g. `7FH3K-9DLS`). Join flow redirects here after validation.

## Flow

1. **Validate session** — redirect to `/join-meeting` if unauthenticated
2. **Fetch meeting** — `GET /api/meetings?code=`
3. **Validate access** — status, expiry, wallet-only, password
4. **Generate token** — `POST /api/livekit/token`
5. **Connect** — `@livekit/components-react` `LiveKitRoom` (audio/video off until 11B)
6. **Connected shell** — header, footer placeholders, sidebar tabs

## Components

| Area | Path |
|------|------|
| Shell | `components/meeting/shell/` |
| Layout | `components/meeting/layout/` |
| Header / Footer / Sidebar | respective folders |
| Loading / Errors | `components/meeting/loading/` |
| Status | `components/meeting/status/` |
| Background | `components/meeting/background/` |

## State

`stores/meeting-room.store.ts` — connection, lifecycle, layout, loading stage, network, reconnect.

## Hooks

`hooks/meeting-room/` — initialization, connection, reconnect, lifecycle, duration.

## Not in 11A

Video grid, mic/camera/screen share, chat, recording controls, host controls, settings.

See `docs/meeting-room-lifecycle.md` and `docs/livekit-room-flow.md`.
