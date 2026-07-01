# Calendar Integration

## Providers

| Provider | Method |
|----------|--------|
| Google Calendar | Prefilled URL via `buildGoogleCalendarUrl` |
| Microsoft Outlook | Deep link via `buildOutlookCalendarUrl` |
| Apple Calendar | ICS download via `/api/calendar/apple` |
| ICS file | `/api/meetings/[id]/ics` or `/api/calendar/ics` |

## Service

`src/services/calendar.service.ts` — export ICS, record `CalendarExport` rows, generate links.

## ICS enhancements

`src/utils/ics-generator.ts` supports:

- Organizer & attendees
- UID, SEQUENCE, METHOD
- Timezone (VTIMEZONE)
- Wallet metadata (`X-NEAR-WALLET`)
- Cancel events (`METHOD:CANCEL`)

## UI

`CalendarButtons` component on meeting details — Google, Outlook, Apple/ICS, download.

## Hooks

`useCalendar(meetingId)` — `openGoogle`, `openOutlook`, `downloadApple`, `exportIcs`.

## API

- `GET /api/calendar/google?meetingId=`
- `GET /api/calendar/outlook?meetingId=`
- `GET /api/calendar/apple?meetingId=`
- `GET /api/calendar/ics?meetingId=`

OAuth sync (Google/Outlook) uses existing `CalendarIntegration` model — full OAuth deferred; link-based export is production-ready.
