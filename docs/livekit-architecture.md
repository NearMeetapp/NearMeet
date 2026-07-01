# LiveKit Architecture

## Layered Design

```
┌─────────────────────────────────────────────────────────┐
│  Step 11 UI (not in Step 10)                            │
│  hooks/livekit/use-livekit.ts                           │
└───────────────────────────┬─────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────┐
│  API Routes + Server Actions                            │
│  app/api/livekit/*  ·  actions/livekit.actions.ts       │
└───────────────────────────┬─────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────┐
│  Domain Service                                         │
│  services/livekit.service.ts                            │
└───────────────────────────┬─────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────┐
│  LiveKit SDK Wrappers (src/lib/livekit/)                │
│  rooms · token · participants · egress · webhooks       │
└───────────────────────────┬─────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────┐
│  LiveKit Cloud / Self-Hosted                            │
└─────────────────────────────────────────────────────────┘
```

## Room Identity

- LiveKit room name = meeting code (`XXXXX-XXXX`)
- Room metadata JSON: `meetingId`, `hostWallet`, `workspaceId`, `meetingType`, `visibility`, `createdBy`
- Prisma: `Meeting.livekitRoomName`, `livekitRoomSid`, timestamps

## Caching

In-memory TTL cache (30s):

- Room info
- Participant lists
- Health status (15s)

Invalidated on webhooks, mutations, and participant changes.

## Retry

`withLiveKitRetry` — exponential backoff for SDK calls (timeouts, 502/503/429).

## Data Channels (Infrastructure)

Topics defined in `data-channels.ts`: chat, emoji, raise_hand, typing, polls, whiteboard, presence, ai.

Envelope format `{ v, type, topic, meetingId, senderIdentity, sentAt, payload }`.

Step 11 UI will publish/subscribe via LiveKit data packets.

## Self-Hosted Migration

1. Deploy LiveKit server
2. Update `LIVEKIT_URL` (https) and `NEXT_PUBLIC_LIVEKIT_URL` (wss)
3. Configure webhooks to `/api/webhooks/livekit`
4. Point S3 egress to your bucket

No application code changes required beyond env vars.

## Testing

- Unit: permissions, token (mocked SDK), webhooks, validation
- Integration: API contract shapes
- Mock `livekit-server-sdk` in Vitest; `server-only` aliased in `vitest.config.ts`
