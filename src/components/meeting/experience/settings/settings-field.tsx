"use client";

import { memo } from "react";

import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export interface SettingsFieldProps {
  label: string;
  description?: string;
  htmlFor?: string;
  className?: string;
  children: React.ReactNode;
}

export const SettingsField = memo(function SettingsField({
  label,
  description,
  htmlFor,
  className,
  children,
}: SettingsFieldProps) {
  return (
    <div className={cn("flex items-center justify-between gap-4 py-2", className)}>
      <div className="min-w-0 flex-1">
        <Label htmlFor={htmlFor} className="text-sm font-medium">
          {label}
        </Label>
        {description && (
          <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        )}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
});
