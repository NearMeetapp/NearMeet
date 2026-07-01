# NearMeet Meeting Scheduler

Scheduling subsystem for Step 9 meeting management.

## Features

### Date & Time
- `scheduledAt` on `Meeting` and `ScheduledMeeting`
- Timezone stored in `ScheduledMeeting.timezone` (IANA string, default `UTC`)
- Duration in `ScheduledMeeting.durationMin` (5–480 minutes)

### Recurring Meetings

Stored in `RecurringMeeting`:

| Field | Description |
|-------|-------------|
| `pattern` | DAILY, WEEKLY, BIWEEKLY, MONTHLY, CUSTOM |
| `interval` | Repeat every N periods |
| `daysOfWeek` | Int array (0=Sun … 6=Sat) for weekly patterns |
| `endDate` | Optional end date |
| `occurrences` | Max occurrence count |

Form mapping (`createMeetingSchema.recurrence`):
- `daily` → `DAILY`
- `weekly` → `WEEKLY`
- `biweekly` → `BIWEEKLY`
- `monthly` → `MONTHLY`
- `custom` → `CUSTOM`

### Reminders

`MeetingReminder` records created from `reminderMinutes` array:
- `remindAt` = scheduledAt − N minutes
- `channel`: `email` or `push`

Email delivery via Resend is Step 12; records are created in Step 9.

### Calendar Export

**ICS File Generation** (`src/utils/ics-generator.ts`):
- RFC 5545 compatible VCALENDAR/VEVENT
- Download via `GET /api/meetings/[id]/ics`
- Server action: `generateIcsAction`

**External Calendar Placeholders:**
- Google Calendar sync — UI toggle `sendCalendarInvite` (integration Step 12+)
- Outlook sync — same placeholder
- `CalendarIntegration` model ready for OAuth providers

### Validation Rules

From `createMeetingSchema`:
- Scheduled/recurring meetings require future `scheduledAt` (unless draft)
- Recurring requires `recurrence` pattern
- Password visibility requires password (min 4 chars)
- `maxParticipants`: 2–1000
- `durationMin`: 5–480

## UI

Scheduling fields in **Create Meeting → Schedule tab**:
- Timezone (auto-detected from browser)
- Duration
- Date/time picker (scheduled & recurring)
- Recurrence pattern & occurrences
- Email/push reminder toggles
- Calendar invite placeholder

## Calendar Page

`/dashboard/calendar` (Step 8) displays scheduled meetings from `useUpcomingMeetingsQuery`.

## Example: Create Scheduled Meeting

```typescript
await createMeetingAction({
  name: "Design Review",
  type: "scheduled",
  scheduledAt: new Date("2026-07-15T14:00:00Z"),
  timezone: "America/New_York",
  durationMin: 45,
  visibilityMode: "WORKSPACE",
  emailReminder: true,
  reminderMinutes: [15, 60],
});
```

## Example: Recurring Weekly Standup

```typescript
await createMeetingAction({
  name: "Weekly Standup",
  type: "recurring",
  scheduledAt: new Date("2026-07-01T09:00:00Z"),
  recurrence: "weekly",
  daysOfWeek: [1, 2, 3, 4, 5],
  recurrenceOccurrences: 52,
  durationMin: 15,
});
```

## Database Schema

```
Meeting ──1:1── ScheduledMeeting
Meeting ──1:1── RecurringMeeting
Meeting ──1:N── MeetingReminder
User    ──1:N── CalendarIntegration (future)
```

See `docs/database-schema.md` for full Prisma models.
