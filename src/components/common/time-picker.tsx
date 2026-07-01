"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export interface TimePickerProps {
  value?: string;
  onChange?: (time: string) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
  step?: number;
}

export function TimePicker({
  value,
  onChange,
  label = "Time",
  disabled = false,
  className,
  id = "time-picker",
  step = 60,
}: TimePickerProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="time"
        value={value}
        step={step}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.value)}
        aria-label={label}
        className="glass-input"
      />
    </div>
  );
}
