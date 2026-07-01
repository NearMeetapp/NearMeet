# NearMeet API Documentation

Base URL: `{APP_URL}/api`

## Authentication

| Method | Endpoint       | Description                             |
| ------ | -------------- | --------------------------------------- |
| GET    | `/auth/nonce`  | Generate sign-in nonce                  |
| POST   | `/auth/verify` | Verify wallet signature, create session |
| POST   | `/auth/logout` | Destroy session                         |

## Meetings

| Method | Endpoint        | Description          |
| ------ | --------------- | -------------------- |
| GET    | `/meetings`     | List user's meetings |
| POST   | `/meetings`     | Create new meeting   |
| GET    | `/meetings/:id` | Get meeting details  |
| PATCH  | `/meetings/:id` | Update meeting       |
| DELETE | `/meetings/:id` | Delete/end meeting   |

## LiveKit

| Method | Endpoint         | Description                |
| ------ | ---------------- | -------------------------- |
| POST   | `/livekit/token` | Generate room access token |

## Invitations

| Method | Endpoint       | Description           |
| ------ | -------------- | --------------------- |
| POST   | `/invitations` | Send email invitation |

## Webhooks

| Method | Endpoint            | Description         |
| ------ | ------------------- | ------------------- |
| POST   | `/webhooks/livekit` | LiveKit room events |

## Health

| Method | Endpoint  | Description          |
| ------ | --------- | -------------------- |
| GET    | `/health` | Service health check |

Full API implementation across Steps 7–12.
