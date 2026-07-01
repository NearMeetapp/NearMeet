# Admin Dashboard

Route: `/dashboard/admin`

## Sections

| Route | Purpose |
|-------|---------|
| `/dashboard/admin` | Overview, health, quotas |
| `/dashboard/admin/members` | Member management, invites |
| `/dashboard/admin/departments` | Department list |
| `/dashboard/admin/teams` | Team list |
| `/dashboard/admin/projects` | Project list |
| `/dashboard/admin/roles` | Permission matrix |
| `/dashboard/admin/branding` | Logo, colors, white label |
| `/dashboard/admin/usage` | Analytics and quotas |
| `/dashboard/admin/audit` | Organization audit logs |
| `/dashboard/admin/api-tokens` | API token manager |
| `/dashboard/admin/webhooks` | Organization webhooks |
| `/dashboard/admin/feature-flags` | Feature flag manager |
| `/dashboard/admin/announcements` | Announcement center |

Requires `admin.access` or equivalent role permission.

Components: `src/components/enterprise/`
