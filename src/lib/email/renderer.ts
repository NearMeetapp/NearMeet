import { render } from "@react-email/render";
import type { EmailTemplateKind } from "@prisma/client";
import * as React from "react";

import { MeetingInvitationEmail } from "@/emails/meeting-invitation";
import { MeetingReminderEmail } from "@/emails/meeting-reminder";
import {
  MeetingCancelledEmail,
  MeetingRescheduledEmail,
  MeetingUpdatedEmail,
  PlaceholderEmail,
  RecordingAvailableEmail,
  ThankYouEmail,
} from "@/emails/meeting-cancelled";
import type { EmailRenderContext } from "@/types/communication.types";

export interface RenderedEmail {
  html: string;
  text: string;
  subject: string;
}

const SUBJECTS: Record<EmailTemplateKind, (ctx: EmailRenderContext) => string> = {
  MEETING_INVITATION: (c) => `Invitation: ${c.meetingTitle}`,
  MEETING_REMINDER: (c) => `Reminder: ${c.meetingTitle}`,
  MEETING_UPDATED: (c) => `Updated: ${c.meetingTitle}`,
  MEETING_CANCELLED: (c) => `Cancelled: ${c.meetingTitle}`,
  MEETING_RESCHEDULED: (c) => `Rescheduled: ${c.meetingTitle}`,
  MEETING_STARTING_SOON: (c) => `Starting soon: ${c.meetingTitle}`,
  THANK_YOU: (c) => `Thanks for joining ${c.meetingTitle}`,
  HOST_CONFIRMATION: (c) => `Host confirmation: ${c.meetingTitle}`,
  PARTICIPANT_CONFIRMATION: (c) => `You're registered: ${c.meetingTitle}`,
  WAITING_ROOM_APPROVAL: () => "You've been admitted to the meeting",
  WAITING_ROOM_REJECTION: () => "Waiting room request declined",
  RECORDING_AVAILABLE: (c) => `Recording ready: ${c.meetingTitle}`,
  WORKSPACE_INVITATION: () => "Workspace invitation",
  ORGANIZATION_INVITATION: () => "Organization invitation",
  PASSWORD_RESET: () => "Password reset (placeholder)",
  VERIFY_WALLET: () => "Verify your wallet (placeholder)",
  NEWSLETTER: () => "NearMeet newsletter (placeholder)",
};

function renderComponent(kind: EmailTemplateKind, context: EmailRenderContext): React.ReactElement {
  switch (kind) {
    case "MEETING_INVITATION":
      return React.createElement(MeetingInvitationEmail, { context });
    case "MEETING_REMINDER":
    case "MEETING_STARTING_SOON":
      return React.createElement(MeetingReminderEmail, {
        context,
        reminderLabel: kind === "MEETING_STARTING_SOON" ? "starting now" : "starting soon",
      });
    case "MEETING_UPDATED":
      return React.createElement(MeetingUpdatedEmail, { context });
    case "MEETING_CANCELLED":
      return React.createElement(MeetingCancelledEmail, { context });
    case "MEETING_RESCHEDULED":
      return React.createElement(MeetingRescheduledEmail, { context });
    case "RECORDING_AVAILABLE":
      return React.createElement(RecordingAvailableEmail, { context });
    case "THANK_YOU":
      return React.createElement(ThankYouEmail, { context });
    default:
      return React.createElement(PlaceholderEmail, {
        title: kind.replace(/_/g, " ").toLowerCase(),
        context,
        body: "This email template is a placeholder for a future release.",
      });
  }
}

export async function renderEmailTemplate(
  kind: EmailTemplateKind,
  context: EmailRenderContext,
  subjectOverride?: string,
): Promise<RenderedEmail> {
  const element = renderComponent(kind, context);
  const html = await render(element);
  const text = await render(element, { plainText: true });
  const subject = subjectOverride ?? SUBJECTS[kind](context);
  return { html, text, subject };
}

export function getEmailSubject(kind: EmailTemplateKind, context: EmailRenderContext): string {
  return SUBJECTS[kind](context);
}
