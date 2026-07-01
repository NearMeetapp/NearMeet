# Attendance Verification

On-chain attendance provides a wallet-linked proof of participation without storing chat or media on NEAR.

## Contract Methods

| Method | Caller | Description |
|--------|--------|-------------|
| `join_meeting` | Participant | Records join timestamp |
| `leave_meeting` | Participant | Records leave time and duration |
| `verify_attendance` | Host | Marks participant attendance as verified |
| `finalize_attendance` | Host | Writes attendance finalized verification record |
| `attendance_history` | View | Returns all attendance records for a meeting |
| `attendance_count` | View | Returns participant count |

## Attendance Record

Each record stores:

- `participant_wallet`
- `join_time`, `leave_time`
- `duration_secs`
- `verification_status`: `Joined` | `Left` | `Verified`

## Backend Sync

After a successful transaction sync, `near-sync.service.ts`:

1. Fetches `attendance_history` from RPC
2. Updates or creates `MeetingAttendance` rows in PostgreSQL
3. Logs `ATTENDANCE_VERIFIED` activity when status is `Verified`

## Host Verification

The host must connect the same NEAR wallet registered as meeting owner. The contract enforces owner-only calls for `verify_attendance` and `finalize_attendance`.

## API

```
POST /api/near/attendance
{
  "meetingId": "uuid",
  "participantWallet": "alice.testnet"
}
```

Returns a contract call payload for wallet signing, followed by `/api/near/sync`.
