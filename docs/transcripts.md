# Transcripts

NearMeet uses **transcript ingestion architecture** — not browser speech recognition.

## Ingestion Flow

1. Recording pipeline (LiveKit) produces transcript segments
2. `POST /api/ai/transcript` ingests segments into `TranscriptSegment`
3. Segments stored with speaker labels, timestamps, confidence, version

## Segment Schema

| Field | Description |
|-------|-------------|
| `speakerLabel` | Display name or identifier |
| `content` | Utterance text |
| `startMs` / `endMs` | Timestamp range |
| `version` | Incremented on re-ingestion |
| `isCorrected` | Placeholder for manual correction |

## API

```
GET  /api/ai/transcript?meetingId=uuid
GET  /api/ai/transcript?meetingId=uuid&format=txt
POST /api/ai/transcript  { meetingId, segments? }
```

## Chunking

Long transcripts are chunked via `chunkText()` and `chunkTranscriptSegments()` before AI processing.

## Export

Plain text export with `[MM:SS] Speaker: content` formatting.
