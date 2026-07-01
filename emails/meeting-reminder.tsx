import { Text } from "@react-email/components";

import { MeetingDetailsBlock, EmailLayout } from "@/emails/components/email-layout";
import type { EmailRenderContext } from "@/types/communication.types";

export interface MeetingReminderEmailProps {
  context: EmailRenderContext;
  reminderLabel?: string;
}

export function MeetingReminderEmail({ context, reminderLabel = "starting soon" }: MeetingReminderEmailProps) {
  return (
    <EmailLayout
      preview={`Reminder: ${context.meetingTitle} is ${reminderLabel}`}
      title={`Meeting ${reminderLabel}`}
      context={context}
    >
      <Text style={{ fontSize: 15, color: "#374151", margin: "0 0 12px" }}>
        This is a reminder for your upcoming meeting.
      </Text>
      <MeetingDetailsBlock context={context} />
    </EmailLayout>
  );
}

export default MeetingReminderEmail;
