# Email System

NearMeet uses **Resend** for transactional email with React Email templates, queued delivery, retry, and audit logging.

## Architecture

| Layer | Path |
|-------|------|
| Resend client | `src/lib/email/resend.ts` |
| Queue | `src/lib/email/queue.ts` |
| Renderer | `src/lib/email/renderer.ts` |
| Tracking | `src/lib/email/tracking.ts` |
| Rate limits | `src/lib/email/rate-limit.ts` |
| Service | `src/services/email.service.ts` |
| Templates | `emails/` |

## Templates

React Email templates for invitations, reminders, cancellations, reschedules, and placeholders for wallet verify, newsletter, etc.

## Database

- `EmailLog` — audit every send
- `EmailDelivery` — Resend ID, attempts, status
- `EmailPreference` — per-user email/calendar prefs
- `InvitationEmail` — legacy invite tracking (still updated)

## API

- `POST /api/email/send`
- `POST /api/email/reminder`
- `GET /api/email/status?meetingId=`

## Server actions

See `src/actions/communication.actions.ts` — `sendInvitationAction`, `sendReminderAction`, `sendCancellationAction`, etc.

## Feature flag

`NEXT_PUBLIC_ENABLE_EMAIL_INVITES` / `featureFlags.emailInvites`

## Test mode

When `NODE_ENV=test`, Resend is mocked and returns synthetic IDs.
