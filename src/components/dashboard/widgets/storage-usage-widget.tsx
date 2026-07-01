"use client";

import { FileImage, FileVideo, FolderOpen, HardDrive } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import type { StorageUsage } from "@/types/dashboard.types";

interface StorageUsageWidgetProps {
  data?: StorageUsage;
  loading?: boolean;
  className?: string;
}

export function StorageUsageWidget({ data, loading, className }: StorageUsageWidgetProps) {
  const items = [
    { label: "Recordings", value: data?.recordingsGb ?? 0, icon: FileVideo },
    { label: "Files", value: data?.filesGb ?? 0, icon: FolderOpen },
    { label: "Images", value: data?.imagesGb ?? 0, icon: FileImage },
  ];

  return (
    <Card variant="glass" className={cn(className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <HardDrive className="h-4 w-4" />
          Storage Usage
        </CardTitle>
        <CardDescription>
          {data?.limitGb ?? 10} GB total capacity
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? (
          <Skeleton className="h-2 w-full" />
        ) : (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Usage</span>
              <span className="font-medium tabular-nums">{data?.usagePercent ?? 0}%</span>
            </div>
            <Progress value={data?.usagePercent ?? 0} aria-label="Storage usage percentage" />
          </div>
        )}
        <div className="space-y-2">
          {items.map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-muted-foreground">
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </span>
              {loading ? (
                <Skeleton className="h-4 w-12" />
              ) : (
                <span className="font-mono tabular-nums">{value} GB</span>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
