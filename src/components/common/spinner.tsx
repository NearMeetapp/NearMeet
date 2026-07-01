import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SpinnerProps extends React.HTMLAttributes<SVGSVGElement> {
  size?: "sm" | "default" | "lg";
  label?: string;
}

const sizeMap = {
  sm: "h-4 w-4",
  default: "h-5 w-5",
  lg: "h-8 w-8",
};

export function Spinner({
  size = "default",
  label = "Loading",
  className,
  ...props
}: SpinnerProps) {
  return (
    <Loader2
      role="status"
      aria-label={label}
      className={cn("animate-spin motion-reduce:animate-none", sizeMap[size], className)}
      {...props}
    />
  );
}
