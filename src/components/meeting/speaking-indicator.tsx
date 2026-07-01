import { cn } from "@/lib/utils";

export interface SpeakingIndicatorProps extends React.HTMLAttributes<HTMLDivElement> {
  isSpeaking?: boolean;
  size?: "sm" | "default" | "lg";
}

const sizeMap = {
  sm: "ring-2 ring-offset-1",
  default: "ring-2 ring-offset-2",
  lg: "ring-[3px] ring-offset-2",
};

export function SpeakingIndicator({
  isSpeaking = false,
  size = "default",
  className,
  children,
  ...props
}: SpeakingIndicatorProps) {
  return (
    <div
      className={cn(
        "rounded-full transition-all duration-200 motion-reduce:transition-none",
        isSpeaking && ["ring-success", sizeMap[size], "ring-offset-background"],
        className,
      )}
      aria-live="polite"
      aria-label={isSpeaking ? "Speaking" : "Not speaking"}
      {...props}
    >
      {children}
    </div>
  );
}
