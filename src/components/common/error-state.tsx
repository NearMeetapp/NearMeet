import type { LucideIcon } from "lucide-react";
import { AlertCircle } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ErrorStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: LucideIcon;
  title?: string;
  message: string;
  retryLabel?: string;
  onRetry?: () => void;
  retryProps?: ButtonProps;
  variant?: "default" | "glass";
}

export function ErrorState({
  icon: Icon = AlertCircle,
  title = "Something went wrong",
  message,
  retryLabel = "Try again",
  onRetry,
  retryProps,
  variant = "default",
  className,
  ...props
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      aria-live="assertive"
      className={cn(
        "flex flex-col items-center justify-center px-4 py-12 text-center",
        variant === "glass" && "glass-card rounded-xl border-destructive/20",
        className,
      )}
      {...props}
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10">
        <Icon className="h-7 w-7 text-destructive" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">{message}</p>
      {onRetry && (
        <Button onClick={onRetry} variant="outline" className="mt-6" {...retryProps}>
          {retryLabel}
        </Button>
      )}
    </div>
  );
}
