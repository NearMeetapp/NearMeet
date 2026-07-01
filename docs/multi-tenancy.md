# Multi-Tenancy Architecture

NearMeet Step 16 implements enterprise multi-tenancy with strict tenant isolation.

## Hierarchy

```
Organization
├── Workspaces
├── Departments (nested hierarchy supported)
├── Teams (public/private)
├── Projects
└── Members (OrganizationMember)
```

Every meeting may optionally belong to a workspace (`Meeting.workspaceId`), which belongs to an organization.

## Tenant Isolation

- All enterprise API routes require authentication and organization membership
- Permissions validated via `src/lib/rbac/check.ts`
- Organization context stored in cookies (`nearmeet-org-id`, `nearmeet-workspace-id`) and `UserOrganizationContext`
- Cross-tenant access returns 403 `PermissionDeniedError`

## User Model

Users may belong to **multiple organizations** simultaneously via `OrganizationMember`. Active org/workspace is switchable from the navbar.

## Database Models

See `prisma/schema.prisma` — Step 16 section for full model list including quotas, audit logs, branding, and feature flags.

## API Pattern

Pass `organizationId` via query param, `x-organization-id` header, or active org cookie.
