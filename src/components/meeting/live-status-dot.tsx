import { cn } from "@/lib/utils";

export type LiveStatus = "live" | "offline" | "connecting" | "waiting";

export interface LiveStatusDotProps extends React.HTMLAttributes<HTMLSpanElement> {
  status: LiveStatus;
  pulse?: boolean;
  label?: string;
}

const statusColors: Record<LiveStatus, string> = {
  live: "bg-destructive",
  offline: "bg-muted-foreground",
  connecting: "bg-warning",
  waiting: "bg-primary",
};

const statusLabels: Record<LiveStatus, string> = {
  live: "Live",
  offline: "Offline",
  connecting: "Connecting",
  waiting: "Waiting",
};

export function LiveStatusDot({
  status,
  pulse = status === "live",
  label,
  className,
  ...props
}: LiveStatusDotProps) {
  const ariaLabel = label ?? statusLabels[status];

  return (
    <span
      role="status"
      aria-label={ariaLabel}
      className={cn("relative inline-flex h-2.5 w-2.5", className)}
      {...props}
    >
      <span
        className={cn(
          "absolute inline-flex h-full w-full rounded-full opacity-75",
          statusColors[status],
          pulse && "animate-ping motion-reduce:animate-none",
        )}
      />
      <span className={cn("relative inline-flex h-2.5 w-2.5 rounded-full", statusColors[status])} />
    </span>
  );
}
