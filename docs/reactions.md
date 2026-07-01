# Reactions

Floating emoji reactions synced over LiveKit data channels.

## Supported emoji

👍 ❤️ 👏 😂 🎉 🔥 👋 🙌

## Flow

1. User selects emoji from footer popover
2. `useEmojiReaction().sendReaction()` publishes on lossy `emoji` topic
3. All clients render `ReactionOverlay` with Framer Motion
4. Reactions auto-dismiss after 4 seconds

## Store

`reaction.store.ts` — `floatingReactions`, `raisedHands`

## Rate limiting

`COLLABORATION_RATE_LIMITS.emoji` — 20 per 10 seconds
