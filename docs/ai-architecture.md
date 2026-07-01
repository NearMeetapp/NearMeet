# AI Architecture

NearMeet Step 14 implements an enterprise AI platform with provider abstraction, structured outputs, and database-backed job queue.

## Layers

```
UI (AISidebar, AI Dashboard)
  → Hooks (useAISummary, useTranscript, ...)
    → API Routes (/api/ai/*)
      → Server Actions
        → Services (summary, transcript, insight, ...)
          → lib/ai/providers (OpenAI Responses API)
            → PostgreSQL (TranscriptSegment, AISummaryVersion, ...)
```

## Provider Abstraction

| File | Role |
|------|------|
| `provider.interface.ts` | `AIProvider` contract |
| `openai.provider.ts` | OpenAI Responses API + structured JSON |
| `provider-factory.ts` | Swappable provider registry |

Future providers (Anthropic, Gemini, Grok, local) register via `registerAIProvider()` without changing business logic.

## Job Queue

`AIJob` model tracks background work:

- Types: `SUMMARY`, `TRANSCRIPT`, `INSIGHTS`, `ACTION_ITEMS`, etc.
- Status: `PENDING` → `QUEUED` → `PROCESSING` → `COMPLETED` / `FAILED`
- Retry with `maxAttempts`

## Data Models

- `TranscriptSegment` — speaker-labeled chunks with timestamps
- `AISummaryVersion` — versioned summaries (executive, detailed, technical, bullet)
- `ActionItem` — owner, priority, deadline, confidence
- `MeetingInsight` — participation, topics, engagement
- `AIUsageLog` — token and cost tracking

Legacy models (`MeetingSummary`, `MeetingActionItem`) remain and are synced for dashboard compatibility.
