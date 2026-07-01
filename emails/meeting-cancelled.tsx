import { Text } from "@react-email/components";

import { MeetingDetailsBlock, EmailLayout } from "@/emails/components/email-layout";
import type { EmailRenderContext } from "@/types/communication.types";

export function MeetingCancelledEmail({ context }: { context: EmailRenderContext }) {
  return (
    <EmailLayout preview={`Cancelled: ${context.meetingTitle}`} title="Meeting cancelled" context={context}>
      <Text style={{ fontSize: 15, color: "#374151" }}>This meeting has been cancelled by the host.</Text>
      <MeetingDetailsBlock context={context} />
    </EmailLayout>
  );
}

export function MeetingUpdatedEmail({ context }: { context: EmailRenderContext }) {
  return (
    <EmailLayout preview={`Updated: ${context.meetingTitle}`} title="Meeting updated" context={context}>
      <Text style={{ fontSize: 15, color: "#374151" }}>Meeting details have been updated.</Text>
      <MeetingDetailsBlock context={context} />
    </EmailLayout>
  );
}

export function MeetingRescheduledEmail({ context }: { context: EmailRenderContext }) {
  return (
    <EmailLayout preview={`Rescheduled: ${context.meetingTitle}`} title="Meeting rescheduled" context={context}>
      <Text style={{ fontSize: 15, color: "#374151" }}>This meeting has been rescheduled.</Text>
      <MeetingDetailsBlock context={context} />
    </EmailLayout>
  );
}

export function RecordingAvailableEmail({ context }: { context: EmailRenderContext }) {
  return (
    <EmailLayout preview={`Recording ready: ${context.meetingTitle}`} title="Recording available" context={context} ctaLabel="View Meeting">
      <Text style={{ fontSize: 15, color: "#374151" }}>The recording for your meeting is being processed and will be available in the dashboard.</Text>
    </EmailLayout>
  );
}

export function ThankYouEmail({ context }: { context: EmailRenderContext }) {
  return (
    <EmailLayout preview={`Thanks for joining ${context.meetingTitle}`} title="Thank you for joining" context={context} ctaLabel={undefined}>
      <Text style={{ fontSize: 15, color: "#374151" }}>Thanks for participating in {context.meetingTitle}.</Text>
    </EmailLayout>
  );
}

export function PlaceholderEmail({ title, context, body }: { title: string; context: EmailRenderContext; body: string }) {
  return (
    <EmailLayout preview={title} title={title} context={context} ctaLabel="">
      <Text style={{ fontSize: 15, color: "#374151" }}>{body}</Text>
    </EmailLayout>
  );
}
