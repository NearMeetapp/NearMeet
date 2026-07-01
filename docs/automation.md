# Automation

Workflow automation for AI-powered post-meeting tasks.

## Trigger Types

- `manual` — Run from workflow dashboard
- `meeting.ended` — Post-meeting pipeline (architecture)

## Services

- `workflow.service.ts` — CRUD and listing
- `automation.service.ts` — Step execution engine

## Step Actions

| Action | Description |
|--------|-------------|
| `ai.generate_summary` | Queue summary generation |
| `ai.extract_action_items` | Extract tasks |
| `ai.assign_owners` | Assign task owners |
| `ai.generate_follow_up` | Draft follow-up email |
| `notifications.schedule_reminders` | Schedule reminders |
| `notifications.notify_participants` | Notify attendees |
| `analytics.update_dashboard` | Refresh analytics |

## Builder

Automation Builder UI is a placeholder for future visual workflow design.
