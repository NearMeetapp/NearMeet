import type { MeetingDetail } from "@/types/meeting.types";

function encode(params: Record<string, string | number | undefined | null>): string {
  return Object.entries(params)
    .filter(([, v]) => v != null && v !== "")
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join("&");
}

export function buildGoogleCalendarUrl(meeting: MeetingDetail): string {
  const start = meeting.scheduledAt ? new Date(meeting.scheduledAt) : new Date();
  const durationMin = meeting.schedule?.durationMin ?? 60;
  const end = new Date(start.getTime() + durationMin * 60 * 1000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

  const details = [
    meeting.description,
    `Join: ${meeting.meetingUrl}`,
    meeting.hostWallet ? `Host wallet: ${meeting.hostWallet}` : null,
    meeting.passwordProtected ? "Password required" : null,
  ]
    .filter(Boolean)
    .join("\n");

  return `https://calendar.google.com/calendar/render?${encode({
    action: "TEMPLATE",
    text: meeting.name,
    dates: `${fmt(start)}/${fmt(end)}`,
    details,
    location: meeting.meetingUrl,
    ctz: meeting.schedule?.timezone ?? "UTC",
  })}`;
}

export function buildOutlookCalendarUrl(meeting: MeetingDetail): string {
  const start = meeting.scheduledAt ? new Date(meeting.scheduledAt) : new Date();
  const durationMin = meeting.schedule?.durationMin ?? 60;
  const end = new Date(start.getTime() + durationMin * 60 * 1000);

  return `https://outlook.live.com/calendar/0/deeplink/compose?${encode({
    path: "/calendar/action/compose",
    rru: "addevent",
    subject: meeting.name,
    body: `${meeting.description ?? ""}\n\nJoin: ${meeting.meetingUrl}`,
    startdt: start.toISOString(),
    enddt: end.toISOString(),
    location: meeting.meetingUrl,
  })}`;
}

export function buildOutlookWebCalendarUrl(meeting: MeetingDetail): string {
  return buildOutlookCalendarUrl(meeting);
}

export function buildAppleCalendarUrl(meetingId: string): string {
  return `/api/calendar/ics?meetingId=${encodeURIComponent(meetingId)}`;
}

export const calendarLinkUtils = {
  google: buildGoogleCalendarUrl,
  outlook: buildOutlookCalendarUrl,
  apple: buildAppleCalendarUrl,
};
