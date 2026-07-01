# Workspaces

Workspaces belong to organizations and scope meetings, members, API keys, and webhooks.

## API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/workspaces?organizationId=` | List workspaces |
| POST | `/api/workspaces?organizationId=` | Create workspace |

## Switching

Use the workspace switcher in the dashboard navbar or `switchOrganizationAction(orgId, workspaceId)`.

## Backward Compatibility

Existing `WorkspaceMember` and `Meeting.workspaceId` fields unchanged. `workspace.service.ts` resolves active workspace from user context.
