# Semantic Search

NearMeet supports meeting content search across transcripts and summaries.

## Search Types

| Type | Source |
|------|--------|
| `transcript` | `TranscriptSegment.content` keyword match |
| `summary` | `AISummaryVersion` text fields |
| `keyword` | Meeting name match |

## API

```
GET  /api/ai/search?q=standup&meetingId=uuid
POST /api/ai/search  { query, meetingId? }
```

## Semantic Scoring

`searchService.semanticSearch()` boosts results when query tokens overlap with snippets. Full vector embeddings can be added via `SEARCH_INDEX` AI jobs in future iterations.

## UI

`TranscriptSearch` component in meeting AI sidebar. Scoped to current meeting when `meetingId` is provided.

## Permissions

Users can only search meetings they created, host, or participated in.
