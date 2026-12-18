import { MEETING_CODE_LENGTH, MEETING_CODE_SEPARATOR } from "./constants";
import { getAppBaseUrl } from "@/utils/app-url";

const CHARSET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Example shown in join/verify inputs (matches real code format). */
export const MEETING_CODE_PLACEHOLDER = "7FH3K-9DLS";

/**
 * Generates a human-readable meeting code in format: XXXXX-XXXX
 * Example: 7FH3K-9DLS
 */
export function generateMeetingCode(): string {
  const chars: string[] = [];
  for (let i = 0; i < MEETING_CODE_LENGTH; i++) {
    chars.push(CHARSET[Math.floor(Math.random() * CHARSET.length)]!);
  }
  const first = chars.slice(0, 5).join("");
  const second = chars.slice(5).join("");
  return `${first}${MEETING_CODE_SEPARATOR}${second}`;
}

/**
 * Validates meeting code format (XXXXX-XXXX)
 */
export function isValidMeetingCode(code: string): boolean {
  const pattern = /^[A-Z2-9]{5}-[A-Z2-9]{4}$/;
  return pattern.test(code.toUpperCase());
}

/**
 * Normalizes meeting code to uppercase
 */
export function normalizeMeetingCode(code: string): string {
  return code.trim().toUpperCase();
}

/**
 * Builds the full meeting URL from a code
 */
export function buildMeetingUrl(code: string, baseUrl?: string): string {
  const base = baseUrl ?? getAppBaseUrl();
  return `${base}/meeting/${normalizeMeetingCode(code)}`;
}
