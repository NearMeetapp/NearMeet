# LiveKit Security

## Secrets

Never expose on the client:

- `LIVEKIT_API_SECRET`
- `LIVEKIT_WEBHOOK_SECRET`
- `LIVEKIT_RECORDING_ACCESS_KEY` / `SECRET_KEY`

Only `NEXT_PUBLIC_LIVEKIT_URL` is public.

## Token Security

- Short-lived JWTs (default 2h TTL)
- Role-based `VideoGrant` (host, moderator, participant, viewer, guest)
- Identity = authenticated user ID
- Metadata includes wallet address and meeting ID

## Webhook Security

- Signature verification on every request
- Rejects missing `Authorization` header
- Activity audit for all received events

## Rate Limiting

| Endpoint bucket | Limit |
|-----------------|-------|
| Token generation | 30/min per user |
| Room create | 20/min |
| Room mutate | 60/min |
| Participants | 120/min |
| Recording | 10/min |

## Authorization

- Room create/delete/lock/recording: host only
- Token generation: authenticated meeting participant
- Participant mute/remove/promote: host only
- Health: authenticated users

## Waiting Room

Participants receive tokens with `canSubscribe: false` and `canPublish: false` until admitted via `admitWaitingParticipant`.

## Room Lock

Room metadata `locked: true` disables publish for non-admin roles.
