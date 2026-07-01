# On-Chain Meetings

NearMeet registers meetings on NEAR to provide tamper-evident metadata and host verification.

## Flow

1. User creates a meeting in PostgreSQL (Steps 9–12).
2. Host opens **Meeting Details → Blockchain** tab.
3. Host clicks **Register on NEAR** (requires connected wallet matching host wallet).
4. Wallet signs `create_meeting` transaction.
5. Client calls `/api/near/sync` with transaction hash.
6. `near-sync.service.ts` updates `OnChainMeeting`, audit logs, and activity logs.

## Metadata Hash

The metadata hash is a SHA-256 digest of canonical meeting fields:

- Meeting UUID
- Code, name, workspace
- Scheduled time, visibility, version

Computed by `computeMeetingMetadataHash()` in `src/utils/near/meeting-hash.ts` and stored both on-chain and in `OnChainMeeting.meetingHash`.

## Database Model

`OnChainMeeting` (1:1 with `Meeting`):

- `contractId`, `meetingHash`, `transactionHash`, `blockHeight`
- `verificationStatus`: `PENDING` | `SUBMITTED` | `CONFIRMED` | `FAILED`
- Linked to host `Wallet`

## API

| Route | Method | Purpose |
|-------|--------|---------|
| `/api/near/create` | POST | Prepare create_meeting call |
| `/api/near/verify` | GET/POST | Verify meeting on-chain |
| `/api/near/sync` | POST | Sync transaction to PostgreSQL |
| `/api/near/history` | GET | Meeting or profile on-chain history |

## Feature Flag

Set `NEXT_PUBLIC_ENABLE_SMART_CONTRACT=true` and `NEXT_PUBLIC_NEAR_CONTRACT_ID` to enable the UI and backend integration.
