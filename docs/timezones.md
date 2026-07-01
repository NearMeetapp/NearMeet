# Timezones

## Detection

`timezoneService.detectUserTimezone()` — uses `Intl.DateTimeFormat().resolvedOptions().timeZone`.

## Formatting

`formatMeetingTime(iso, timezone)` — localized display for emails and UI.

## DST

`isDstAwareTimezone(tz)` — compares offset in January vs July.

## User override

- `UserProfile.timezone`
- `EmailPreference.timezone`
- `TimezoneSelector` component

## Meeting schedule

`ScheduledMeeting.timezone` stored on create; used in ICS `DTSTART;TZID=` and Google Calendar `ctz` param.

Emails show both meeting timezone and localized time via `scheduledAtLocal`.
