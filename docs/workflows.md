# AI Workflows

Automated multi-step pipelines triggered by events or manually.

## Default Workflow

**Post-Meeting Automation** (`post-meeting-automation`):

1. Generate summary
2. Extract action items
3. Assign owners
4. Generate follow-up email
5. Schedule reminders
6. Notify participants
7. Update dashboard

## API

```bash
GET /api/copilot/workflows?organizationId=...
GET /api/copilot/workflows?organizationId=...&view=runs
POST /api/copilot/workflows { "action": "run", "workflowId": "..." }
POST /api/copilot/workflows { "action": "trigger_post_meeting", "meetingId": "..." }
```

## Models

- `Workflow` — Definition with `stepsJson`
- `WorkflowRun` — Execution instance
- `WorkflowStep` — Individual step status

## Future

Visual automation builder (placeholder in UI). Webhook triggers and custom step plugins.
