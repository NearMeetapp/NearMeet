import { MeetingDetailsBlock, EmailLayout, RsvpButtons } from "@/emails/components/email-layout";
import type { EmailRenderContext } from "@/types/communication.types";

export interface MeetingInvitationEmailProps {
  context: EmailRenderContext;
}

export function MeetingInvitationEmail({ context }: MeetingInvitationEmailProps) {
  return (
    <EmailLayout
      preview={`You're invited to ${context.meetingTitle}`}
      title="You're invited"
      context={context}
      ctaLabel="Join Meeting"
      ctaHref={context.inviteUrl ?? context.meetingUrl}
    >
      <MeetingDetailsBlock context={context} />
      <RsvpButtons context={context} />
    </EmailLayout>
  );
}

export default MeetingInvitationEmail;
