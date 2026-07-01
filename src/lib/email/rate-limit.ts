import { checkRateLimit } from "@/utils/rate-limit";
import { EMAIL_RATE_LIMIT } from "@/types/communication.types";

export function checkEmailRateLimit(userId: string, meetingId?: string): boolean {
  const userOk = checkRateLimit(
    `email:user:${userId}`,
    EMAIL_RATE_LIMIT.perUserPerHour,
    60 * 60 * 1000,
  ).allowed;
  if (!userOk) return false;

  if (meetingId) {
    return checkRateLimit(
      `email:meeting:${meetingId}`,
      EMAIL_RATE_LIMIT.perMeetingPerHour,
      60 * 60 * 1000,
    ).allowed;
  }

  return true;
}
