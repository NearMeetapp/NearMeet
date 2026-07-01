# Email Templates

React Email templates in `emails/` with shared `EmailLayout`.

## Implemented

| Template | File | Kind |
|----------|------|------|
| Meeting Invitation | `meeting-invitation.tsx` | MEETING_INVITATION |
| Reminder | `meeting-reminder.tsx` | MEETING_REMINDER |
| Cancelled / Updated / Rescheduled | `meeting-cancelled.tsx` | multiple |
| Recording / Thank you | `meeting-cancelled.tsx` | placeholders |

## Placeholders (no AI/backend)

PASSWORD_RESET, VERIFY_WALLET, NEWSLETTER, WORKSPACE_INVITATION, ORGANIZATION_INVITATION, WAITING_ROOM_* — render generic placeholder layout.

## Features

- Brand color (#6366f1 default)
- Workspace logo slot
- Host wallet in footer
- QR code image
- Join CTA + copy link
- RSVP buttons
- Plain text via `@react-email/render`
- ICS attachment on invite/cancel/reschedule

## Renderer

`src/lib/email/renderer.ts` — maps `EmailTemplateKind` → component → HTML/text.

## Registry

`EmailTemplate` + `TemplateVersion` Prisma models; `emailTemplateService.ensureDefaults()` seeds core kinds.
