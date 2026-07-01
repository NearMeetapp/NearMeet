# LiveKit Infrastructure (Step 10)

NearMeet uses [LiveKit Cloud](https://livekit.io/cloud) for real-time conferencing. The backend in `src/lib/livekit/` is production-ready and supports migration to self-hosted LiveKit by changing `LIVEKIT_URL` and `NEXT_PUBLIC_LIVEKIT_URL`.

## Architecture

```
Client (Step 11) → POST /api/livekit/token → JWT
                → WebRTC → LiveKit Cloud
LiveKit Cloud  → POST /api/webhooks/livekit → DB sync
Host/Moderator → REST APIs → RoomServiceClient / EgressClient
```

## Environment

| Variable | Purpose |
|----------|---------|
| `LIVEKIT_URL` | Server API (`https://…`) |
| `NEXT_PUBLIC_LIVEKIT_URL` | Client WebSocket (`wss://…`) |
| `LIVEKIT_API_KEY` / `LIVEKIT_API_SECRET` | SDK auth |
| `LIVEKIT_WEBHOOK_SECRET` | Webhook JWT verification |
| `LIVEKIT_RECORDING_*` | S3 egress storage |

## Modules

| Module | Responsibility |
|--------|----------------|
| `client.ts` | Singleton SDK clients |
| `token.ts` | JWT generation by role |
| `rooms.ts` | Room CRUD, lock/unlock, cleanup |
| `participants.ts` | Mute, remove, promote, transfer host |
| `egress.ts` / `recording.ts` | LiveKit Egress + DB records |
| `ingress.ts` | RTMP/WHIP (future streaming) |
| `webhooks.ts` | Event → Prisma sync |
| `presence.ts` | Participant metrics |
| `data-channels.ts` | Topic/message envelope (no UI) |

## Server Actions

- `createLiveKitRoomAction`
- `deleteLiveKitRoomAction` / `closeLiveKitRoomAction`
- `generateParticipantTokenAction` / `generateHostTokenAction` / `generateViewerTokenAction`
- `lockLiveKitRoomAction` / `unlockLiveKitRoomAction`
- `startLiveKitRecordingAction` / `stopLiveKitRecordingAction`

## React Query Hooks

`src/hooks/livekit/use-livekit.ts` — token, room, participants, health, mutations.

## Step 11

Meeting Room UI consumes tokens and hooks only. No UI is implemented in Step 10.
