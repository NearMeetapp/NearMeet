export function detectUserTimezone(): string {
  if (typeof Intl !== "undefined" && Intl.DateTimeFormat) {
    return Intl.DateTimeFormat().resolvedOptions().timeZone ?? "UTC";
  }
  return "UTC";
}

export function formatMeetingTime(
  isoDate: string | Date,
  timezone: string,
  options?: Intl.DateTimeFormatOptions,
): string {
  const date = isoDate instanceof Date ? isoDate : new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "TBD";
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      dateStyle: "medium",
      timeStyle: "short",
      ...options,
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

export function isDstAwareTimezone(timezone: string): boolean {
  try {
    const jan = new Intl.DateTimeFormat("en-US", { timeZone: timezone, timeZoneName: "shortOffset" })
      .formatToParts(new Date("2026-01-15T12:00:00Z"))
      .find((p) => p.type === "timeZoneName")?.value;
    const jul = new Intl.DateTimeFormat("en-US", { timeZone: timezone, timeZoneName: "shortOffset" })
      .formatToParts(new Date("2026-07-15T12:00:00Z"))
      .find((p) => p.type === "timeZoneName")?.value;
    return jan !== jul;
  } catch {
    return false;
  }
}

export const timezoneService = {
  detectUserTimezone,
  formatMeetingTime,
  isDstAwareTimezone,
};
