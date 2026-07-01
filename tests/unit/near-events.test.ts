import { describe, expect, it } from "vitest";

import { nearEventsService } from "@/services/near-events.service";

describe("nearEventsService", () => {
  it("parses EVENT_JSON contract logs", () => {
    const logs = [
      'EVENT_JSON:MeetingCreated:{"meeting_id":"m1","meeting_code":"CODE1","owner_wallet":"alice.testnet","metadata_hash":"abc"}',
    ];
    const events = nearEventsService.parseLogs(logs);
    expect(events).toHaveLength(1);
    expect(events[0]?.type).toBe("MeetingCreated");
    expect(events[0]?.meetingId).toBe("m1");
  });

  it("extracts meeting id from mixed logs", () => {
    const logs = [
      "some other log",
      'EVENT_JSON:ParticipantJoined:{"meeting_id":"m2","participant_wallet":"bob.testnet","join_time":1000}',
    ];
    expect(nearEventsService.extractMeetingIdFromLogs(logs)).toBe("m2");
  });
});
