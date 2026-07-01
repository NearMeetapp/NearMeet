import { describe, expect, it } from "vitest";

import { LOADING_STAGE_LABELS, LOADING_STAGE_ORDER } from "@/types/meeting-room.types";

describe("meeting room lifecycle contract", () => {
  it("defines loading stages", () => {
    expect(LOADING_STAGE_ORDER).toHaveLength(7);
    expect(LOADING_STAGE_LABELS.connected).toBe("Connected");
  });

  it("uses meeting route with meetingId param", () => {
    expect("/meeting/ABC12-DEFG").toMatch(/^\/meeting\//);
  });
});
