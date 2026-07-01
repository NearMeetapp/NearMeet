# Meeting Summary

AI generates multi-format summaries from meeting transcripts.

## Summary Types

| Format | Field |
|--------|-------|
| Executive | `executiveSummary` |
| Detailed | `detailedSummary` |
| Technical | `technicalSummary` |
| Bullet | `bulletSummary` |

Additional structured fields:

- Timeline (time + event pairs)
- Key decisions
- Highlights
- Risks

## Generation

```
POST /api/ai/summary
{ "meetingId": "uuid" }
```

Streaming:

```
POST /api/ai/summary
{ "meetingId": "uuid", "stream": true }
```

## Versioning

Each generation creates a new `AISummaryVersion` with incrementing `version`. Previous versions accessible via `GET /api/ai/summary?meetingId=uuid`.

## Prompts

System and user prompts in `src/lib/ai/prompts/summary.prompt.ts`. Templates stored in `PromptTemplate` / `PromptVersion`.
