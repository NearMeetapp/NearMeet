# LiveKit Room Flow (Client)

## Sequence

```
MeetingRoomClient
  → useRoomInitialization
      → fetch meeting
      → useLiveKitToken.mutateAsync
  → LiveKitRoom (connect=true, audio=false, video=false)
      → RoomAudioRenderer (silent until 11B)
      → useMeetingRoom (inside provider)
          → connectionStateChanged → store
          → useParticipants → participant count
```

## Single connection

- One `LiveKitRoom` instance per page
- `connect` toggled false during reconnect
- `disconnectOnPageLeave: true`
- No duplicate token fetches after success

## Token payload

From Step 10: identity, wallet, meetingId, role, serverUrl, JWT.

## Events

| LiveKit event | Store update |
|---------------|--------------|
| Connected | `connectionState=connected`, `isLive=true`, `joinedAt` |
| Reconnecting | `lifecycleState=reconnecting` |
| Disconnected | schedule reconnect or leave |

## Step 11B

Enable `audio` / `video` props and publish tracks from device store.
