"use client";

import type { LucideIcon } from "lucide-react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface AnalyticsCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  value: string | number;
  description?: string;
  icon?: LucideIcon;
  trend?: number;
  loading?: boolean;
  variant?: "default" | "glass" | "meeting";
}

export function AnalyticsCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
  loading = false,
  variant = "glass",
  className,
  ...props
}: AnalyticsCardProps) {
  const trendUp = trend !== undefined && trend >= 0;

  return (
    <Card variant={variant} className={cn(className)} {...props}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        {Icon && <Icon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />}
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-8 w-24" />
        ) : (
          <>
            <div className="text-2xl font-bold tabular-nums">{value}</div>
            {(description || trend !== undefined) && (
              <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                {trend !== undefined && (
                  <span
                    className={cn(
                      "flex items-center gap-0.5 font-medium",
                      trendUp ? "text-success" : "text-destructive",
                    )}
                    aria-label={`Trend ${trendUp ? "up" : "down"} ${Math.abs(trend)}%`}
                  >
                    {trendUp ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    {Math.abs(trend)}%
                  </span>
                )}
                {description && <span>{description}</span>}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
