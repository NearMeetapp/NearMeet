import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface ParticipantBadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  count: number;
  max?: number;
  showMax?: boolean;
}

export function ParticipantBadge({
  count,
  max,
  showMax = true,
  className,
  ...props
}: ParticipantBadgeProps) {
  return (
    <Badge
      variant="glass"
      aria-label={`${count}${max ? ` of ${max}` : ""} participants`}
      className={cn("font-normal tabular-nums", className)}
      {...props}
    >
      {count}
      {showMax && max !== undefined && ` / ${max}`}
    </Badge>
  );
}
