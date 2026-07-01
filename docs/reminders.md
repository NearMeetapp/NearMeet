# Reminders

## Defaults

24h, 1h, 30m, 15m, 5m before meeting (`DEFAULT_REMINDER_MINUTES`).

## Storage

- `MeetingReminder` — scheduled remindAt, sentAt, channel
- `ReminderJob` — processor queue with status lifecycle

## Scheduler

`reminderService.processDueReminders()` — query pending jobs where `scheduledAt <= now`, send reminder emails, mark complete.

Call via `processRemindersAction` (host/cron) or `POST /api/email/reminder` for manual sends.

## Cancel

On meeting cancel, `reminderService.cancelReminders(meetingId)` marks pending jobs cancelled.

## User prefs

`EmailPreference.receiveReminders` and `reminderMinutes` array.

## UI

`ReminderDialog` / `ReminderSettings` on meeting details and create flow.
