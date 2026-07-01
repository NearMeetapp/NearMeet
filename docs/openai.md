# OpenAI Integration

NearMeet uses the **OpenAI Responses API** as the primary AI provider.

## Configuration

```env
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini
AI_ENABLED=true
AI_PROVIDER=openai
AI_MAX_OUTPUT_TOKENS=4096
AI_RATE_LIMIT_PER_MINUTE=30
```

## Responses API

Implemented in `src/lib/ai/providers/openai.provider.ts`:

- Structured outputs via JSON schema (`strict: true`)
- Streaming via `stream: true` on `/api/ai/summary?stream=true`
- Token usage extracted from response metadata
- Cost estimated via `src/lib/ai/utils/cost.ts`

## Mock Mode

When `OPENAI_API_KEY` is unset, services return deterministic mock outputs so development and tests work without API calls.

## Rate Limiting

In-memory per-user rate limit via `checkAIRateLimit()` in `src/lib/ai/usage.ts`.

## Usage Logging

Every AI operation logs to `AIUsageLog` and `MeetingAIUsage` with tokens and estimated USD cost.
