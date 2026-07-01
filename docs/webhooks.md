# Webhooks

Enterprise webhook platform with signing, retry, and replay.

## Events

- `meeting.started`, `meeting.ended`
- `recording.ready`
- `ai.summary.generated`
- `action_items.created`
- `workspace.created`, `organization.created`
- `user.joined`, `invitation.accepted`
- `workflow.completed`, `plugin.installed`

## Signing

Headers:
- `X-NearMeet-Signature`
- `X-NearMeet-Timestamp`

Verify with HMAC-SHA256.

## Delivery

`WebhookDelivery` model tracks attempts, response codes, and retry schedule.

## Replay

POST `/api/v1/webhooks` with `{ "action": "replay", "deliveryId": "..." }`
