# Moderation

Host and moderator controls for NearMeet meetings.

## Server API

`POST /api/livekit/participants` actions:

| Action | Host | Moderator |
|--------|------|-----------|
| mute | ✓ | ✓ |
| remove | ✓ | ✓ |
| promote | ✓ | — |
| demote | ✓ | — |
| transfer_host | ✓ | — |
| admit | ✓ | — |

Room lock/unlock via `/api/livekit/room/lock` and `/unlock`.

## Client

- `useModeration()` hook with confirmation dialogs on destructive actions
- Audit log in `moderation.store.ts`
- Toast notifications via Sonner

## Security

All actions require authenticated session and server-side host verification via `livekitService`.
