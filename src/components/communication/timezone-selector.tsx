"use client";

import { memo, useMemo } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { detectUserTimezone } from "@/services/timezone.service";

const COMMON_TIMEZONES = [
  "UTC",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Paris",
  "Asia/Tokyo",
  "Asia/Singapore",
  "Australia/Sydney",
];

export interface TimezoneSelectorProps {
  value?: string;
  onChange?: (tz: string) => void;
}

export const TimezoneSelector = memo(function TimezoneSelector({ value, onChange }: TimezoneSelectorProps) {
  const detected = useMemo(() => detectUserTimezone(), []);
  const current = value ?? detected;

  return (
    <div className="space-y-1">
      <Label htmlFor="timezone">Timezone</Label>
      <Select value={current} onValueChange={onChange}>
        <SelectTrigger id="timezone" aria-label="Select timezone">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {[detected, ...COMMON_TIMEZONES.filter((t) => t !== detected)].map((tz) => (
            <SelectItem key={tz} value={tz}>
              {tz}{tz === detected ? " (detected)" : ""}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
});
