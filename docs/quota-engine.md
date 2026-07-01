# Quota Engine

The quota engine prevents organizations from exceeding plan limits and surfaces upgrade prompts.

## Components

| Module | Role |
|--------|------|
| `saasQuotaService` (`usage.service.ts`) | Check and enforce limits |
| `quotaService` (`quota.service.ts`) | Enterprise quotas + SaaS delegation |
| `FeatureLimit` | Per-plan metric caps in DB |
| `limitsJson` on plans | Authoritative limit source |

## Limit Keys

| Key | Enforced against |
|-----|------------------|
| `maxMeetings` | Monthly meeting count |
| `aiCredits` | Monthly AI tokens |
| `apiRequests` | Monthly API calls |
| `recordingHours` | Monthly recording hours |
| `storageGb` | Monthly storage consumption |

Enterprise tier uses `-1` as unlimited sentinel (`isUnlimited()`).

## API

```typescript
const result = await saasQuotaService.checkLimit(orgId, "aiCredits", 100);
// { allowed, used, limit, upgradeRequired, message? }

await saasQuotaService.enforce(orgId, "aiCredits", 100); // throws if exceeded
```

## Sync on Plan Change

`billingService.syncQuotasFromPlan()` updates legacy quota tables (`MeetingQuota`, `StorageQuota`, `AIQuota`, `RecordingQuota`) when subscriptions change.

## UI Behavior

- Usage dashboard shows `percentUsed` per metric
- Warning at ≥90% utilization
- Upgrade dialog available from Subscription Center

## Tests

See `tests/unit/saas-plans.test.ts` for `withinLimit` / `isUnlimited` helpers.
