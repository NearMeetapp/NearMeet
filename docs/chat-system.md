# Chat System

NearMeet Step 11C delivers real-time meeting chat over LiveKit data channels.

## Architecture

- **Transport:** LiveKit `publishData` on topic `chat` (reliable)
- **Envelope:** `encodeLiveKitDataMessage` in `src/lib/livekit/data-channels.ts`
- **Store:** `chat.store.ts` — messages, unread count, typing users, search
- **Hooks:** `useChatSync()` (listeners), `useChat()` (send/actions)

## Features

| Feature | Implementation |
|---------|----------------|
| Send / receive | Data channel + optimistic UI |
| Typing indicator | Lossy `typing` topic |
| Unread count | `chat.store` when not scrolled to bottom |
| Search | Client-side filter on message body |
| Copy message | Context menu on bubbles |
| Rate limiting | `COLLABORATION_RATE_LIMITS.chat` |

## Components

`MeetingChat`, `ChatBody`, `ChatInput`, `ChatBubble`, `TypingIndicator`

## Security

Messages are validated by meeting ID in envelope. Server-side publish permissions enforced via LiveKit JWT grants.
