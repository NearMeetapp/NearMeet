"use client";

import { AnalyticsCard } from "@/components/dashboard/analytics-card";
import { cn } from "@/lib/utils";

import type { AnalyticsCardProps } from "@/components/dashboard/analytics-card";

interface StatsGridProps {
  stats: AnalyticsCardProps[];
  loading?: boolean;
  className?: string;
  columns?: 2 | 3 | 4 | 6;
}

const colClass = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
  6: "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6",
};

export function StatsGrid({ stats, loading = false, className, columns = 4 }: StatsGridProps) {
  return (
    <div className={cn("grid gap-4", colClass[columns], className)} role="list">
      {stats.map((stat) => (
        <AnalyticsCard key={stat.title} {...stat} loading={loading} role="listitem" />
      ))}
    </div>
  );
}
