import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type NetworkQuality = "excellent" | "good" | "fair" | "poor" | "unknown";

export interface NetworkQualityBadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  quality: NetworkQuality;
}

const config: Record<
  NetworkQuality,
  { label: string; variant: "success" | "default" | "warning" | "destructive" | "secondary" }
> = {
  excellent: { label: "Excellent", variant: "success" },
  good: { label: "Good", variant: "default" },
  fair: { label: "Fair", variant: "warning" },
  poor: { label: "Poor", variant: "destructive" },
  unknown: { label: "Unknown", variant: "secondary" },
};

export function NetworkQualityBadge({ quality, className, ...props }: NetworkQualityBadgeProps) {
  const { label, variant } = config[quality];

  return (
    <Badge
      variant={variant}
      className={cn("gap-1.5 font-normal", className)}
      aria-label={`Network quality: ${label}`}
      {...props}
    >
      <span className="flex gap-0.5" aria-hidden="true">
        {[1, 2, 3].map((bar) => (
          <span
            key={bar}
            className={cn(
              "w-0.5 rounded-full bg-current",
              bar === 1 && "h-1.5",
              bar === 2 && "h-2",
              bar === 3 && "h-2.5",
              quality === "poor" && bar > 1 && "opacity-30",
              quality === "fair" && bar > 2 && "opacity-30",
              quality === "unknown" && "opacity-30",
            )}
          />
        ))}
      </span>
      {label}
    </Badge>
  );
}
