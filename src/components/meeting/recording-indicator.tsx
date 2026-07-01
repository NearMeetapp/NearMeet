import { Circle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface RecordingIndicatorProps extends React.HTMLAttributes<HTMLDivElement> {
  isRecording?: boolean;
  duration?: string;
}

export function RecordingIndicator({
  isRecording = false,
  duration,
  className,
  ...props
}: RecordingIndicatorProps) {
  if (!isRecording) return null;

  return (
    <Badge
      variant="live"
      role="status"
      aria-live="polite"
      aria-label={`Recording in progress${duration ? `, ${duration}` : ""}`}
      className={cn("gap-1.5", className)}
      {...props}
    >
      <Circle className="h-2 w-2 fill-current" aria-hidden="true" />
      REC{duration ? ` · ${duration}` : ""}
    </Badge>
  );
}
