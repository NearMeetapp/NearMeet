import type { EmailLogStatus, EmailTemplateKind } from "@prisma/client";

export interface SendEmailPayload {
  to: string;
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
  attachments?: Array<{ filename: string; content: string | Buffer }>;
  tags?: Array<{ name: string; value: string }>;
}

export interface SendEmailResult {
  resendId: string | null;
  success: boolean;
  error?: string;
}

export interface EmailQueueJob {
  id: string;
  payload: SendEmailPayload;
  meta: {
    userId?: string;
    meetingId?: string;
    invitationId?: string;
    templateKind: EmailTemplateKind;
  };
  attempts: number;
  maxAttempts: number;
}

export interface EmailRenderContext {
  meetingTitle: string;
  meetingCode: string;
  meetingUrl: string;
  inviteUrl?: string;
  hostName: string;
  hostWallet?: string | null;
  hostAvatarUrl?: string | null;
  scheduledAt?: string | null;
  scheduledAtLocal?: string | null;
  timezone: string;
  durationMin: number;
  description?: string | null;
  password?: string | null;
  workspaceName?: string | null;
  workspaceLogoUrl?: string | null;
  qrCodeUrl?: string | null;
  brandColor?: string;
  rsvpAcceptUrl?: string;
  rsvpDeclineUrl?: string;
  rsvpMaybeUrl?: string;
  securityNotice?: string;
  expirationNotice?: string;
}

export interface EmailDeliveryRecord {
  id: string;
  emailLogId: string;
  resendId: string | null;
  status: EmailLogStatus;
  attempts: number;
  lastError: string | null;
  sentAt: string | null;
  deliveredAt: string | null;
  openedAt: string | null;
}

export interface EmailLogRecord {
  id: string;
  templateKind: EmailTemplateKind;
  toEmail: string;
  subject: string;
  status: EmailLogStatus;
  meetingId: string | null;
  invitationId: string | null;
  createdAt: string;
  deliveries: EmailDeliveryRecord[];
}

export const DEFAULT_REMINDER_MINUTES = [1440, 60, 30, 15, 5] as const;

export const EMAIL_RATE_LIMIT = {
  perUserPerHour: 50,
  perMeetingPerHour: 100,
} as const;
