import {
  generateMeetingCode,
  isValidMeetingCode,
  normalizeMeetingCode,
} from "@/utils/meeting-code";
import { describe, expect, it } from "vitest";

describe("meeting-code", () => {
  it("generates code in XXXXX-XXXX format", () => {
    const code = generateMeetingCode();
    expect(isValidMeetingCode(code)).toBe(true);
  });

  it("normalizes to uppercase", () => {
    expect(normalizeMeetingCode("abc12-def3")).toBe("ABC12-DEF3");
  });

  it("rejects invalid formats", () => {
    expect(isValidMeetingCode("invalid")).toBe(false);
    expect(isValidMeetingCode("12345-6789")).toBe(false);
  });
});
