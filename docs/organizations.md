# Organizations

## Overview

Organizations are the top-level tenant in NearMeet. Each organization has members, workspaces, departments, teams, projects, quotas, and admin settings.

## API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/organizations` | List user's organizations |
| POST | `/api/organizations` | Create organization |
| GET | `/api/organizations/[orgId]` | Organization detail |
| POST | `/api/organizations/[orgId]` | Switch active organization |
| GET | `/api/organizations/[orgId]/members` | List members |
| POST | `/api/organizations/[orgId]/members` | Invite member |

## Server Actions

`src/actions/enterprise.actions.ts` — `createOrganizationAction`, `switchOrganizationAction`, `inviteMemberAction`, member management actions.

## Roles

Organization roles: `OWNER`, `ADMIN`, `MANAGER`, `MODERATOR`, `MEMBER`, `GUEST`.

## Seed Data

Default org: `near-protocol` with Alice as OWNER and Bob as MEMBER.
