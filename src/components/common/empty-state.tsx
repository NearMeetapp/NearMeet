import type { LucideIcon } from "lucide-react";
import { Inbox } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  actionProps?: ButtonProps;
  variant?: "default" | "glass";
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  actionLabel,
  onAction,
  actionProps,
  variant = "default",
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div
      role="status"
      aria-label={title}
      className={cn(
        "flex flex-col items-center justify-center px-4 py-12 text-center",
        variant === "glass" && "glass-card rounded-xl",
        className,
      )}
      {...props}
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-muted">
        <Icon className="h-7 w-7 text-muted-foreground" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-semibold">{title}</h3>
      {description && <p className="mt-2 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {(action || (actionLabel && onAction)) && (
        <div className="mt-6">
          {action ?? (
            <Button onClick={onAction} variant="outline" {...actionProps}>
              {actionLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
