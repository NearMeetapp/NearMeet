"use client";

import { memo, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

function formatDuration(totalSecs: number): string {
  const h = Math.floor(totalSecs / 3600);
  const m = Math.floor((totalSecs % 3600) / 60);
  const s = totalSecs % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export const MeetingDuration = memo(function MeetingDuration({
  seconds,
  className,
}: {
  seconds: number;
  className?: string;
}) {
  return (
    <time className={cn("font-mono text-sm tabular-nums text-muted-foreground", className)}>
      {formatDuration(seconds)}
    </time>
  );
});

export const MeetingClock = memo(function MeetingClock({ className }: { className?: string }) {
  const [time, setTime] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <time className={cn("text-sm tabular-nums text-muted-foreground", className)} dateTime={time.toISOString()}>
      {time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
    </time>
  );
});
