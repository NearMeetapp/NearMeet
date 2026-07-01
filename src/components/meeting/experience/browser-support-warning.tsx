"use client";

import { memo, useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";

import { detectBrowserSupport } from "@/utils/experience/browser-support";
import { cn } from "@/lib/utils";

export const BrowserSupportWarning = memo(function BrowserSupportWarning({
  className,
}: {
  className?: string;
}) {
  const [info, setInfo] = useState<ReturnType<typeof detectBrowserSupport> | null>(null);

  useEffect(() => {
    setInfo(detectBrowserSupport());
  }, []);

  if (!info || info.warnings.length === 0) return null;

  return (
    <div
      role="alert"
      className={cn(
        "flex items-start gap-2 rounded-lg border border-amber-500/50 bg-amber-500/10 px-4 py-3 text-sm",
        className,
      )}
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden />
      <div>
        <p className="font-medium">Browser compatibility ({info.browser})</p>
        <ul className="mt-1 list-inside list-disc text-muted-foreground">
          {info.warnings.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      </div>
    </div>
  );
});
