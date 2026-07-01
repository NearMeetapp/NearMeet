# Audio System

NearMeet Step 11B delivers microphone publishing, speaking detection, and audio rendering.

## Architecture

- **Hooks:** `useMicrophone()` — LiveKit mic toggle with echo cancellation, noise suppression, AGC
- **Store:** `media.store.ts` — mic state, level meter, errors
- **Renderer:** `RoomAudioRenderer` in `MeetingShell`

## Features

| Feature | Implementation |
|---------|----------------|
| Mute / unmute | Footer `MicButton` + `useMicrophone` |
| Speaking detection | LiveKit `useIsSpeaking` on tiles |
| Input level meter | `ParticipantEvent.AudioLevelChanged` → `MicLevelMeter` |
| Permission errors | `PermissionDialog` / `MediaErrorCard` |

## Audio processing

Capture options enable browser defaults:

- Echo cancellation
- Noise suppression
- Auto gain control

## Accessibility

Mic buttons expose `aria-pressed` and `aria-label`. Speaking state is announced on tiles via `aria-label`.
