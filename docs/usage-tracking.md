# Usage Tracking

The usage engine records consumption per organization for quota enforcement and billing analytics.

## Metrics

| `UsageMetricType` | Tracked in `OrganizationUsage` |
|-------------------|-------------------------------|
| `MEETING_MINUTES` | `meetingMinutes` |
| `STORAGE_GB` | `storageGb` |
| `BANDWIDTH_GB` | `bandwidthGb` |
| `RECORDING_HOURS` | `recordingHours` |
| `AI_TOKENS` / `AI_REQUESTS` | `aiTokens`, `aiRequests` |
| `API_REQUESTS` | `apiRequests` |
| `PLUGIN_EXECUTIONS` | via `UsageRecord` |
| `WORKFLOW_EXECUTIONS` | via `UsageRecord` |

## Granular Snapshots

Daily rollups also exist in:

- `MeetingUsage`, `StorageUsage`, `RecordingUsage`
- `AIUsage` (table: `saas_ai_usage`)
- `BandwidthUsage`

## Recording Usage

```typescript
await usageService.record(organizationId, "AI_TOKENS", tokenCount);
```

Each record creates a `UsageRecord` and increments the daily `OrganizationUsage` snapshot.

## Reading Usage

```typescript
const summary = await usageService.getSummary(userId, organizationId);
// Returns used values, plan limits, and percentUsed per metric
```

## API

```
GET /api/usage?organizationId=
```

## UI

`/dashboard/billing/usage` — progress bars with upgrade prompts at 90%+ utilization.

## Integration Points

- `quotaService.incrementAiUsage()` delegates to `usageService.record()`
- Platform admin revenue dashboard aggregates `OrganizationUsage`
