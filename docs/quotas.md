# Quotas

Organization usage limits tracked via quota models.

## Models

| Model | Limits |
|-------|--------|
| `MeetingQuota` | Concurrent meetings, duration, participants |
| `RecordingQuota` | Max recordings, storage |
| `StorageQuota` | Total storage GB |
| `AIQuota` | Requests and tokens per period |
| `UsageQuota` | Generic metric limits |

## API

`GET /api/quotas?organizationId=`

## Service

`src/services/quota.service.ts` — `getSummary()`, `incrementAiUsage()`

Default limits seeded on organization creation.
