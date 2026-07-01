# LiveKit Webhooks

Endpoint: `POST /api/webhooks/livekit`

## Verification

Uses `WebhookReceiver` with `LIVEKIT_API_KEY` and `LIVEKIT_WEBHOOK_SECRET`. The `Authorization` header must contain a valid LiveKit JWT. Invalid signatures return `401`.

## Handled Events

| Event | Database Action |
|-------|-----------------|
| `room_started` | Set `livekitRoomSid`, `livekitCreatedAt`, status `ACTIVE` |
| `room_finished` | Set `livekitEndedAt`, status `ENDED` |
| `participant_joined` | Update participant `livekitSid`, `MeetingEvent` JOINED |
| `participant_left` | Participant status LEFT, `MeetingEvent` LEFT |
| `track_published` / `track_unpublished` | Camera/mic/screen share events |
| `egress_started` / `egress_ended` | Sync `MeetingRecording` |
| `ingress_started` / `ingress_ended` | Activity log |

## Audit Trail

Every webhook is logged to `activity_logs` with action `livekit.webhook.received` and event metadata.

## Retry

Webhook processing uses exponential backoff (3 attempts) for transient LiveKit API failures during downstream sync.

## LiveKit Cloud Setup

1. Open LiveKit Cloud → Settings → Webhooks
2. URL: `https://your-domain/api/webhooks/livekit`
3. Copy signing secret → `LIVEKIT_WEBHOOK_SECRET`

## Health

`GET /api/livekit/health` exposes `webhooks.lastReceivedAt` and `webhooks.configured`.
