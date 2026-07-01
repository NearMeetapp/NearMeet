# Platform Operations

Operations dashboard for cloud infrastructure management.

## Access

Requires `platform_admins` entry (same guard as Platform Admin).

## Route

`/dashboard/platform-operations`

## Sections

| Section | Description |
|---------|-------------|
| Overview | Status, uptime, queue depth, regions |
| Infrastructure | Component inventory |
| Regions | 6 global regions with roles |
| Queues | Depth, dead-letter, recent jobs |
| Workers | Registered workers and status |
| Redis / Cache | Hit/miss metrics |
| Storage | Object inventory |
| Monitoring | Service health |
| Metrics | Resource metrics |
| Tracing | OpenTelemetry spans |
| Incidents | Active incident management |
| Maintenance | Scheduled windows |
| Runtime Config | Live flags |
| Deployments | Release tracking |

## Hooks

`usePlatformHealth()`, `useMetrics()`, `useRegions()`, `useQueues()`, `useWorkers()`, `useRuntimeConfig()`, `useIncidents()`, `useMaintenance()`

## Related

- SaaS ops: `/dashboard/platform-admin`
- Org admin: `/dashboard/admin`
