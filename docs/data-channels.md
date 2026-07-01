# Data Channels

LiveKit data channel definitions for NearMeet collaboration.

## Topics

| Topic | Reliability | Purpose |
|-------|-------------|---------|
| chat | reliable | Messages |
| typing | lossy | Typing indicators |
| emoji | lossy | Reactions |
| raise_hand | reliable | Hand raise queue |
| presence | lossy | Presence snapshots |
| host_actions | reliable | Moderation events |
| participant_events | reliable | Join/leave/media events |
| notifications | reliable | In-meeting notifications |

Placeholders: `polls_placeholder`, `whiteboard_placeholder`, `future_ai_placeholder`

## Envelope

```typescript
{ v: 1, type, topic, meetingId, senderIdentity, sentAt, payload }
```

## Usage

```typescript
import { useDataChannelPublisher } from "@/hooks/meeting/collaboration";
const { publish } = useDataChannelPublisher();
await publish("chat", "chat.message", { body: "Hello" });
```

Listen via `@livekit/components-react` `useDataChannel(topic, handler)`.
