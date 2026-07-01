import { describe, expect, it } from "vitest";

import { buildInviteUrl, buildMeetingUrl, buildPersonalMeetingUrl, buildVanityMeetingUrl } from "@/utils/meeting-url";

describe("meeting-url", () => {
  it("builds meeting URLs", () => {
    expect(buildMeetingUrl("ABC12-DEF3")).toContain("/meeting/ABC12-DEF3");
    expect(buildPersonalMeetingUrl("user.near")).toContain("/l/user.near");
    expect(buildVanityMeetingUrl("design-review")).toContain("/meet/design-review");
    expect(buildInviteUrl("token-123")).toContain("invite=token-123");
  });
});
