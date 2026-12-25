"use client";

import { memo } from "react";
import { AlertCircle, AlertTriangle, Info } from "lucide-react";

import { useDiagnosticsStore } from "@/stores/diagnostics.store";
import { cn } from "@/lib/utils";

const ICONS = {
  info: Info,
  warning: AlertTriangle,
  error: AlertCircle,
} as const;

export const MeetingQualityCard = memo(function MeetingQualityCard({
  className,
}: {
  className?: string;
}) {
  const issues = useDiagnosticsStore((s) => s.qualityIssues).filter(
    (issue) => issue.severity !== "info",
  );

  if (issues.length === 0) return null;

  return (
    <div className={cn("space-y-2", className)} role="status" aria-live="polite">
      {issues.map((issue) => {
        const Icon = ICONS[issue.severity];
        return (
          <div
            key={issue.id}
            className={cn(
              "flex gap-2 rounded-lg border p-3 text-sm",
              issue.severity === "error" && "border-destructive/50 bg-destructive/5",
              issue.severity === "warning" && "border-amber-500/50 bg-amber-500/5",
              issue.severity === "info" && "border-muted bg-muted/50",
            )}
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <div>
              <p className="font-medium">{issue.message}</p>
              {issue.recommendation && (
                <p className="mt-0.5 text-xs text-muted-foreground">{issue.recommendation}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
});
