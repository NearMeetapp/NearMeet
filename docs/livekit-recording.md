# LiveKit Recording

Recordings use the **LiveKit Egress API** with S3 output. NearMeet does not upload files manually.

## Modes

| Mode | Egress API |
|------|------------|
| `composite` | `startRoomCompositeEgress` |
| `audio_only` | Composite + `audioOnly: true` |
| `video_only` | Composite + `videoOnly: true` |
| `participant` | `startParticipantEgress` |
| `screen_share` | Participant egress + `screenShare: true` |
| `track` | `startTrackEgress` |

## Storage

Configured via env:

- `LIVEKIT_RECORDING_BUCKET`
- `LIVEKIT_RECORDING_REGION`
- `LIVEKIT_RECORDING_ACCESS_KEY`
- `LIVEKIT_RECORDING_SECRET_KEY`

Path pattern: `recordings/{meetingId}/composite/{room_name}-{time}.mp4`

## Database

`MeetingRecording` stores:

- `livekitId` (egress ID)
- `status` (PENDING → RECORDING → PROCESSING → COMPLETED/FAILED)
- `startedAt`, `endedAt`, `durationSecs`
- `url` (S3 path)
- `fileSize`

Webhook `egress_ended` triggers `syncRecordingFromEgress`.

## API

```http
POST /api/livekit/recording   # via server action startLiveKitRecordingAction
```

Stop via `stopLiveKitRecordingAction` with `egressId`.

## Feature Flag

`NEXT_PUBLIC_ENABLE_RECORDING` gates client UI in Step 11; server respects host-only recording from meeting permissions.
