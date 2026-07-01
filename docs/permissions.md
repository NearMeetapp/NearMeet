# Permissions

Permission codes defined in `src/lib/rbac/permissions.ts`.

| Code | Category |
|------|----------|
| `meeting.create` | meetings |
| `meeting.delete` | meetings |
| `meeting.record` | meetings |
| `recording.download` | meetings |
| `workspace.manage` | workspace |
| `organization.manage` | organization |
| `billing.manage` | billing |
| `ai.use` | ai |
| `analytics.view` | analytics |
| `member.invite` | members |
| `member.remove` | members |
| `admin.access` | admin |
| `department.manage` | structure |
| `team.manage` | structure |
| `project.manage` | structure |
| `webhook.manage` | integrations |
| `api_token.manage` | integrations |
| `feature_flag.manage` | admin |
| `audit.view` | admin |

Custom permissions can be added per organization in the `Permission` table.
