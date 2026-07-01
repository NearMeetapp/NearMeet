"use client";

import { Activity } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import type { SystemService, SystemServiceStatus } from "@/types/dashboard.types";

const statusConfig: Record<SystemServiceStatus, { label: string; color: string; dot: string }> = {
  operational: { label: "Operational", color: "text-success", dot: "bg-success" },
  degraded: { label: "Degraded", color: "text-warning", dot: "bg-warning" },
  down: { label: "Down", color: "text-destructive", dot: "bg-destructive" },
};

interface SystemStatusWidgetProps {
  services?: SystemService[];
  loading?: boolean;
  className?: string;
}

export function SystemStatusWidget({ services = [], loading, className }: SystemStatusWidgetProps) {
  return (
    <Card variant="glass" className={cn(className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Activity className="h-4 w-4" />
          System Status
        </CardTitle>
        <CardDescription>Platform service health</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-full" />
            ))}
          </div>
        ) : (
          <ul className="space-y-2" role="list" aria-label="System services">
            {services.map((service) => {
              const config = statusConfig[service.status];
              return (
                <li
                  key={service.key}
                  className="flex items-center justify-between rounded-lg border px-3 py-2"
                >
                  <span className="text-sm font-medium">{service.name}</span>
                  <div className="flex items-center gap-2">
                    {service.latencyMs !== undefined && (
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {service.latencyMs}ms
                      </span>
                    )}
                    <span className={cn("flex items-center gap-1.5 text-xs font-medium", config.color)}>
                      <span
                        className={cn("h-2 w-2 rounded-full", config.dot)}
                        aria-hidden="true"
                      />
                      {config.label}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
