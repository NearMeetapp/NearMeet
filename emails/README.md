# Email Templates — NearMeet

HTML email templates for Resend API integration.

## Templates

| File                    | Purpose                             | Step    |
| ----------------------- | ----------------------------------- | ------- |
| `meeting-invite.tsx`    | Meeting invitation with join button | Step 12 |
| `meeting-reminder.tsx`  | Reminder before scheduled meeting   | Step 12 |
| `meeting-cancelled.tsx` | Meeting cancellation notice         | Step 12 |

## Email Contents (Invite)

- Meeting title
- Host wallet address
- Meeting link
- Meeting time
- Join button (CTA)
- Beautiful HTML design with glassmorphism styling

## Usage

```typescript
import { sendMeetingInvite } from "@/emails/meeting-invite";
await sendMeetingInvite({ to, meeting, host });
```

Full implementation in **Step 12**.
