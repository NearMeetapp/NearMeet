# Incident Response

## Incident Lifecycle

```
INVESTIGATING → IDENTIFIED → MONITORING → RESOLVED
```

## Creating Incidents

```typescript
await incidentService.create("LiveKit connectivity degraded", "Elevated error rate", "HIGH");
await incidentService.addTimeline(incidentId, "Root cause identified: DNS issue");
await incidentService.resolve(incidentId);
```

## Severity Levels

| Level | Response |
|-------|----------|
| LOW | Next business day |
| MEDIUM | Within 4 hours |
| HIGH | Within 1 hour |
| CRITICAL | Immediate, all-hands |

## UI

- **Incidents**: `/dashboard/platform-operations/incidents`
- **Maintenance**: `/dashboard/platform-operations/maintenance`

## API

```
GET /api/platform/incidents
GET /api/platform/maintenance
```

## Status Page

Display active incidents and maintenance windows. Outage banners driven by `maintenance_mode` runtime flag.

## Post-Incident

1. Resolve incident in dashboard
2. Document timeline in `IncidentTimeline`
3. Create deployment with fixes tracked in `Deployment` / `Release`

## Communication

Use existing announcement system for org-level comms; platform-wide via maintenance windows.
