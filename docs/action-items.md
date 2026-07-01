# Action Items

AI extracts actionable tasks from meeting transcripts and summaries.

## Fields

| Field | Description |
|-------|-------------|
| `title` | Short task name |
| `description` | Full detail |
| `owner` | Assignee name or wallet |
| `priority` | LOW, MEDIUM, HIGH, CRITICAL |
| `deadline` | Optional due date |
| `status` | OPEN, IN_PROGRESS, DONE, CANCELLED |
| `confidence` | 0–1 model confidence |

## API

```
GET  /api/ai/action-items?meetingId=uuid
POST /api/ai/action-items  { meetingId }
PATCH /api/ai/action-items  { id, title?, status?, ... }
```

## Editing

Hosts can update action items via `PATCH` or `updateActionItem()` server action.

## Legacy Sync

Items also written to `MeetingActionItem` for dashboard analytics compatibility.
