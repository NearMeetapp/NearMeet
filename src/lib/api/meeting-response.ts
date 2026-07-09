import "server-only";

import { resolveAppBaseUrl } from "@/utils/app-url.server";
import { patchMeetingDetailUrls } from "@/utils/meeting-share-url";

import type { MeetingDetail } from "@/types/meeting.types";

export function withResolvedMeetingUrls(
  meeting: MeetingDetail,
  request: Request,
): MeetingDetail {
  return patchMeetingDetailUrls(meeting, resolveAppBaseUrl(request));
}

export function withResolvedMeetingListUrls(
  meetings: MeetingDetail[],
  request: Request,
): MeetingDetail[] {
  const baseUrl = resolveAppBaseUrl(request);
  return meetings.map((meeting) => patchMeetingDetailUrls(meeting, baseUrl));
}
