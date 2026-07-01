# NearMeet Meeting Management (Step 9)

Enterprise meeting management module — comparable to Google Meet, Zoom, Microsoft Teams, and Discord Events scheduling.

**Scope:** Meeting CRUD, scheduling, templates, drafts, invitations, QR/ICS. **Not included:** LiveKit, WebRTC, meeting room UI (Steps 10–11).

## Architecture

```
UI (React Hook Form + Zod)
  ↓ Server Actions / API Routes
Services (meeting, invitation, template)
  ↓ Prisma Transactions
PostgreSQL (Meeting, MeetingSettings, ScheduledMeeting, RecurringMeeting, Invitation, …)
```

## Meeting Types

| Type | Prisma `MeetingType` | Initial Status |
|------|---------------------|----------------|
| Instant | `INSTANT` | `WAITING` |
| Scheduled | `SCHEDULED` | `SCHEDULED` |
| Recurring | `RECURRING` | `SCHEDULED` |
| Personal Room | `INSTANT` + `metadata.isPersonalRoom` | `WAITING` |
| Template-based | Uses `MEETING_TEMPLATES` or DB templates | varies |
| Draft | Any type + `DRAFT` status | `DRAFT` |

## Routes

| Route | Purpose |
|-------|---------|
| `/create-meeting` | Multi-tab creation form |
| `/join-meeting` | Join by code |
| `/dashboard/meetings` | Meeting table (all) |
| `/dashboard/meetings/drafts` | Draft meetings |
| `/dashboard/meetings/templates` | Template library |
| `/dashboard/meetings/[id]` | Meeting details & management |
| `/dashboard/meetings/[id]/checklist` | Host pre-start checklist |

## API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| GET/POST | `/api/meetings` | List / create |
| GET/PATCH/DELETE | `/api/meetings/[id]` | CRUD |
| POST | `/api/meetings/bulk` | Bulk delete/archive/cancel/restore |
| GET | `/api/meetings/[id]/ics` | Download ICS file |
| GET | `/api/meetings/[id]/qr` | QR code data |
| GET/POST | `/api/invitations` | List / create invites |
| GET/POST | `/api/templates` | List / create templates |
| GET/PATCH/DELETE | `/api/templates/[id]` | Template CRUD |

## Server Actions

Located in `src/actions/meeting.actions.ts`:

- `createMeetingAction`, `updateMeetingAction`, `deleteMeetingAction`
- `duplicateMeetingAction`, `cancelMeetingAction`, `archiveMeetingAction`, `restoreMeetingAction`
- `publishDraftAction`, `bulkMeetingAction`
- `joinMeetingAction`, `inviteToMeetingAction`
- `generateIcsAction`, `generateQrAction`
- Template actions: create, update, delete, duplicate, favorite

## Visibility Modes

Stored in `Meeting.metadata.visibilityMode`:

- `PUBLIC`, `PRIVATE`, `WORKSPACE`
- `PASSWORD` (requires password hash)
- `INVITE_ONLY`, `WALLET_ONLY`, `TOKEN_GATED` (future-ready)

## Security & Permissions

- **MeetingSettings** (Prisma): lobby, waiting room, recording, chat, screen share, reactions, raise hand, mute/camera on entry, guests
- **Meeting.metadata**: host approval, block anonymous, auto lock/end, AI permissions, file sharing, moderator controls

## Templates

- **Built-in:** `src/config/meeting-templates.ts` (12 templates)
- **Custom:** `MeetingTemplate` model — create, edit, delete, duplicate, favorite

## Drafts

Meetings with `status: DRAFT`. Actions: save draft, publish, duplicate, delete.

## Invitations

- Email and wallet address invites via `Invitation` model
- Status: PENDING, ACCEPTED, DECLINED, EXPIRED, etc.
- Invite links: `/join-meeting?invite=<token>`

## URLs

| Type | Format |
|------|--------|
| Meeting code | `https://nearmeet.app/meeting/XXXXX-XXXX` |
| Personal link | `https://nearmeet.app/l/<wallet>` |
| Vanity URL | `https://nearmeet.app/meet/<slug>` |

## Database Additions (Step 9)

- `Meeting.metadata` (Json) — extended fields
- `MeetingTemplate` — user custom templates
- `MeetingFavorite` — favorites & pinned meetings

## Testing

```bash
pnpm test tests/unit/meeting-*.test.ts
pnpm test tests/unit/meeting-validation.test.ts
pnpm test tests/unit/ics-generator.test.ts
```

## File Structure

```
src/
├── actions/meeting.actions.ts
├── services/meeting.service.ts
├── services/invitation.service.ts
├── services/template.service.ts
├── lib/meetings/meeting-mapper.ts
├── lib/meetings/audit.ts
├── lib/validations/meeting.schema.ts
├── components/meetings/
│   ├── create-meeting-page.tsx
│   ├── join-meeting-page.tsx
│   ├── meeting-details-page.tsx
│   ├── host-checklist-page.tsx
│   └── create-meeting/
└── app/(dashboard)/
    ├── create-meeting/page.tsx
    ├── join-meeting/page.tsx
    └── dashboard/meetings/
```
