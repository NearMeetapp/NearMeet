import { getAppBaseUrl, isLocalhostOrigin, rewriteUrlOrigin } from "@/utils/app-url";

import type { MeetingDetail } from "@/types/meeting.types";

export function getClientAppOrigin(): string | null {
  if (typeof window === "undefined") return null;

  const configured = process.env.NEXT_PUBLIC_APP_URL;
  if (configured && !isLocalhostOrigin(configured)) {
    return configured.replace(/\/$/, "");
  }

  return window.location.origin;
}

/** Use the domain the user is actually on (fixes stale localhost links on Vercel). */
export function resolveMeetingShareUrl(url: string, preferredOrigin?: string | null): string {
  const origin = preferredOrigin ?? getClientAppOrigin();
  if (!origin) return url;
  return rewriteUrlOrigin(url, origin);
}

export function resolveMeetingDetailShareUrls(
  meeting: MeetingDetail,
  preferredOrigin?: string | null,
): Pick<MeetingDetail, "meetingUrl" | "vanityUrl" | "personalLink"> {
  const origin = preferredOrigin ?? getClientAppOrigin();
  if (!origin) {
    return {
      meetingUrl: meeting.meetingUrl,
      vanityUrl: meeting.vanityUrl,
      personalLink: meeting.personalLink,
    };
  }

  return {
    meetingUrl: resolveMeetingShareUrl(meeting.meetingUrl, origin),
    vanityUrl: meeting.vanityUrl ? resolveMeetingShareUrl(meeting.vanityUrl, origin) : null,
    personalLink: meeting.personalLink
      ? resolveMeetingShareUrl(meeting.personalLink, origin)
      : null,
  };
}

export function getPrimaryMeetingShareUrl(meeting: MeetingDetail, preferredOrigin?: string | null): string {
  const urls = resolveMeetingDetailShareUrls(meeting, preferredOrigin);
  return urls.vanityUrl ?? urls.meetingUrl;
}

export function patchMeetingDetailUrls(meeting: MeetingDetail, baseUrl: string): MeetingDetail {
  return { ...meeting, ...resolveMeetingDetailShareUrls(meeting, baseUrl) };
}
