import "server-only";

export type NearContractEventType =
  | "MeetingCreated"
  | "MeetingUpdated"
  | "MeetingStarted"
  | "MeetingEnded"
  | "OwnershipTransferred"
  | "ParticipantJoined"
  | "ParticipantLeft"
  | "AttendanceVerified"
  | "MeetingArchived";

export interface ParsedNearEvent {
  type: NearContractEventType;
  meetingId?: string;
  payload: Record<string, unknown>;
}

const EVENT_PREFIX = "EVENT_JSON:";

function tryParseJson(line: string): Record<string, unknown> | null {
  try {
    return JSON.parse(line) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export const nearEventsService = {
  parseLogs(logs: string[]): ParsedNearEvent[] {
    const events: ParsedNearEvent[] = [];

    for (const log of logs) {
      if (!log.startsWith(EVENT_PREFIX)) continue;

      const body = log.slice(EVENT_PREFIX.length);
      const colon = body.indexOf(":");
      if (colon <= 0) continue;

      const eventType = body.slice(0, colon) as NearContractEventType;
      const parsed = tryParseJson(body.slice(colon + 1));
      if (!parsed) continue;

      events.push({
        type: eventType,
        meetingId:
          typeof parsed.meeting_id === "string"
            ? parsed.meeting_id
            : undefined,
        payload: parsed,
      });
    }

    return events;
  },

  hasVerificationKind(logs: string[], kind: string): boolean {
    return logs.some((log) => log.includes(kind));
  },

  extractMeetingIdFromLogs(logs: string[]): string | null {
    for (const event of this.parseLogs(logs)) {
      if (event.meetingId) return event.meetingId;
    }
    return null;
  },
};
