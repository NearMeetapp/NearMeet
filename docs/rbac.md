# RBAC

Enterprise Role-Based Access Control via `src/lib/rbac/`.

## Built-in Roles

| Role | Description |
|------|-------------|
| OWNER | Full access including billing |
| ADMIN | Full access except billing |
| MANAGER | Workspace/team/dept management, analytics |
| MODERATOR | Meeting moderation, AI, recordings |
| MEMBER | Standard collaboration |
| GUEST | Limited meeting access |

## Custom Roles

`EnterpriseRole` + `RolePermission` models support custom roles per organization.

## Permission Check

```typescript
await requirePermission(userId, organizationId, PERMISSIONS.MEMBER_INVITE);
```

## Role Hierarchy

`assertRoleHierarchy()` prevents privilege escalation when modifying members.

See [permissions.md](./permissions.md) for the full permission matrix.
