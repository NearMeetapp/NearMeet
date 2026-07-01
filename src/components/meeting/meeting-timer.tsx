"use client";

import * as React from "react";
import { formatDuration } from "@/utils/date";
import { cn } from "@/lib/utils";

export interface MeetingTimerProps extends React.HTMLAttributes<HTMLTimeElement> {
  startedAt?: Date | null;
  running?: boolean;
}

export function MeetingTimer({
  startedAt,
  running = true,
  className,
  ...props
}: MeetingTimerProps) {
  const [elapsed, setElapsed] = React.useState(0);

  React.useEffect(() => {
    if (!startedAt || !running) return;

    const start = startedAt.getTime();
    const tick = () => setElapsed(Math.floor((Date.now() - start) / 1000));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [startedAt, running]);

  if (!startedAt) return null;

  return (
    <time
      dateTime={`PT${elapsed}S`}
      role="timer"
      aria-label={`Meeting duration: ${formatDuration(elapsed)}`}
      className={cn("font-mono text-sm tabular-nums text-muted-foreground", className)}
      {...props}
    >
      {formatDuration(elapsed)}
    </time>
  );
}
