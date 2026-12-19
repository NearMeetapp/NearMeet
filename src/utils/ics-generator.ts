import type { MeetingDetail } from "@/types/meeting.types";
import type { EmailRenderContext } from "@/types/communication.types";
import { buildInviteUrl, buildQrCodeUrl, getAppBaseUrl } from "@/utils/meeting-url";
import { formatMeetingTime } from "@/services/timezone.service";

export interface IcsAttendee {
  email: string;
  name?: string;
  rsvp?: boolean;
}

export interface IcsOptions {
  method?: "PUBLISH" | "REQUEST" | "CANCEL";
  sequence?: number;
  organizerEmail?: string;
  organizerName?: string;
  attendees?: IcsAttendee[];
  timezone?: string;
  uid?: string;
  walletMetadata?: string;
}

function formatIcsDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
}

function formatIcsDateLocal(date: Date, tz: string): string {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).formatToParts(date);
    const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
    return `${get("year")}${get("month")}${get("day")}T${get("hour")}${get("minute")}${get("second")}`;
  } catch {
    return formatIcsDate(date);
  }
}

function escapeIcs(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

export function generateIcsContent(meeting: MeetingDetail, options: IcsOptions = {}): string {
  const tz = options.timezone ?? meeting.schedule?.timezone ?? "UTC";
  const start = meeting.scheduledAt ? new Date(meeting.scheduledAt) : new Date();
  const durationMin = meeting.schedule?.durationMin ?? 60;
  const end = new Date(start.getTime() + durationMin * 60 * 1000);
  const host = new URL(getAppBaseUrl()).hostname;
  const uid = options.uid ?? `${meeting.id}@${host}`;
  const now = formatIcsDate(new Date());
  const method = options.method ?? "PUBLISH";
  const sequence = options.sequence ?? 0;

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//NearMeet//Meeting Scheduler//EN",
    "CALSCALE:GREGORIAN",
    `METHOD:${method}`,
    "BEGIN:VTIMEZONE",
    `TZID:${escapeIcs(tz)}`,
    "END:VTIMEZONE",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `SEQUENCE:${sequence}`,
    `DTSTAMP:${now}`,
    `DTSTART;TZID=${escapeIcs(tz)}:${formatIcsDateLocal(start, tz)}`,
    `DTEND;TZID=${escapeIcs(tz)}:${formatIcsDateLocal(end, tz)}`,
    `SUMMARY:${escapeIcs(meeting.name)}`,
    meeting.description
      ? `DESCRIPTION:${escapeIcs(meeting.description)}\\nJoin: ${meeting.meetingUrl}`
      : `DESCRIPTION:Join: ${meeting.meetingUrl}`,
    `URL:${meeting.meetingUrl}`,
    `LOCATION:${meeting.meetingUrl}`,
    options.organizerEmail
      ? `ORGANIZER;CN=${escapeIcs(options.organizerName ?? "Host")}:mailto:${options.organizerEmail}`
      : "",
    ...(options.attendees ?? []).map(
      (a) =>
        `ATTENDEE;RSVP=${a.rsvp !== false ? "TRUE" : "FALSE"};CN=${escapeIcs(a.name ?? a.email)}:mailto:${a.email}`,
    ),
    options.walletMetadata
      ? `X-NEAR-WALLET:${escapeIcs(options.walletMetadata)}`
      : meeting.hostWallet
        ? `X-NEAR-WALLET:${escapeIcs(meeting.hostWallet)}`
        : "",
    method === "CANCEL" ? "STATUS:CANCELLED" : "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return lines.filter(Boolean).join("\r\n");
}

export function generateIcsFilename(meeting: MeetingDetail): string {
  const slug = meeting.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${slug || "meeting"}.ics`;
}

export function buildEmailRenderContext(
  meeting: MeetingDetail,
  extras?: Partial<EmailRenderContext> & { inviteToken?: string },
): EmailRenderContext {
  const tz = meeting.schedule?.timezone ?? "UTC";
  const scheduledAt = meeting.scheduledAt ?? meeting.schedule?.scheduledAt ?? null;
  const inviteUrl = extras?.inviteToken ? buildInviteUrl(extras.inviteToken) : undefined;

  return {
    meetingTitle: meeting.name,
    meetingCode: meeting.code,
    meetingUrl: meeting.vanityUrl ?? meeting.meetingUrl,
    inviteUrl,
    hostName: meeting.hostName ?? "Host",
    hostWallet: meeting.hostWallet,
    scheduledAt,
    scheduledAtLocal: scheduledAt ? formatMeetingTime(scheduledAt, tz) : null,
    timezone: tz,
    durationMin: meeting.schedule?.durationMin ?? 60,
    description: meeting.description,
    qrCodeUrl: buildQrCodeUrl(meeting.vanityUrl ?? meeting.meetingUrl),
    brandColor: "#6366f1",
    securityNotice: meeting.passwordProtected
      ? "This meeting may require a password to join."
      : "Do not share this link with untrusted parties.",
    expirationNotice: meeting.expiresAt
      ? `This meeting link expires ${formatMeetingTime(meeting.expiresAt, tz)}.`
      : undefined,
    rsvpAcceptUrl: inviteUrl
      ? `${getAppBaseUrl()}/api/rsvp?token=${extras?.inviteToken}&response=ACCEPTED`
      : undefined,
    rsvpDeclineUrl: inviteUrl
      ? `${getAppBaseUrl()}/api/rsvp?token=${extras?.inviteToken}&response=DECLINED`
      : undefined,
    rsvpMaybeUrl: inviteUrl
      ? `${getAppBaseUrl()}/api/rsvp?token=${extras?.inviteToken}&response=MAYBE`
      : undefined,
    ...extras,
  };
}
