# AI Chat

ChatGPT-style interface for NearMeet Copilot.

## Features

- Conversation history with pin/delete
- Markdown-friendly responses
- Citation links to meetings and sources
- Tool-augmented answers
- Organization context

## Usage

1. Navigate to **Dashboard → Copilot**
2. Type a question about meetings, projects, or tasks
3. Review citations below the response
4. Access history at **Copilot → History**

## Streaming

Architecture supports SSE streaming (Step 14 pattern). Current implementation returns complete responses; streaming can be enabled via OpenAI provider integration.

## Conversation API

```typescript
POST /api/copilot/chat
{
  "organizationId": "...",
  "message": "What action items are open?",
  "conversationId": "..." // optional
}
```
