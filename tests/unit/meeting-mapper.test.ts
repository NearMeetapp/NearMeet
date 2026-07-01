import { describe, expect, it } from "vitest";

import {
  mapRecurrenceToPrisma,
  mapVisibilityToPrisma,
  resolveInitialStatus,
  resolveMeetingType,
  resolveVisibilityMode,
} from "@/lib/meetings/meeting-mapper";

describe("meeting-mapper", () => {
  it("maps visibility modes to prisma", () => {
    expect(mapVisibilityToPrisma("PUBLIC")).toBe("PUBLIC");
    expect(mapVisibilityToPrisma("WORKSPACE")).toBe("WORKSPACE");
    expect(mapVisibilityToPrisma("PASSWORD")).toBe("PRIVATE");
  });

  it("resolves initial status for drafts", () => {
    expect(resolveInitialStatus("draft", true)).toBe("DRAFT");
    expect(resolveInitialStatus("instant", false)).toBe("WAITING");
    expect(resolveInitialStatus("scheduled", false)).toBe("SCHEDULED");
  });

  it("maps meeting types", () => {
    expect(resolveMeetingType("recurring")).toBe("RECURRING");
    expect(resolveMeetingType("scheduled")).toBe("SCHEDULED");
    expect(resolveMeetingType("instant")).toBe("INSTANT");
  });

  it("maps recurrence patterns", () => {
    expect(mapRecurrenceToPrisma("daily")).toBe("DAILY");
    expect(mapRecurrenceToPrisma("biweekly")).toBe("BIWEEKLY");
  });

  it("resolves visibility mode from metadata", () => {
    expect(
      resolveVisibilityMode(
        { password: "hash", visibility: "PRIVATE" } as never,
        { inviteOnly: true },
      ),
    ).toBe("INVITE_ONLY");
  });
});
