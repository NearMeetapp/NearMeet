# RSVP

## Model

`RSVP` table linked 1:1 to `Invitation` with status: `PENDING`, `ACCEPTED`, `MAYBE`, `DECLINED`.

## Token flow

Email invitation includes RSVP links:

```
/api/rsvp?token={invitationToken}&response=ACCEPTED|MAYBE|DECLINED
```

Redirects to join page with RSVP confirmation.

## Authenticated updates

`POST /api/rsvp` with `{ invitationId, status }`  
Server action: `updateRSVPAction`

## Service

`src/services/rsvp.service.ts`

## UI

- `RSVPDialog` — accept/maybe/decline
- `MeetingAttendanceCard` — host dashboard summary
- Email template includes RSVP buttons

## Notifications

Host receives in-app notification when RSVP updates.
