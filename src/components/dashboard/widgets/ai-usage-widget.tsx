"use client";

import { Bot, DollarSign, FileText, Sparkles } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import type { AIUsage } from "@/types/dashboard.types";

interface AIUsageWidgetProps {
  data?: AIUsage;
  loading?: boolean;
  className?: string;
}

export function AIUsageWidget({ data, loading, className }: AIUsageWidgetProps) {
  const metrics = [
    { label: "Transcripts", value: data?.transcripts ?? 0, icon: FileText },
    { label: "Summaries", value: data?.summaries ?? 0, icon: Sparkles },
    { label: "Tokens Used", value: (data?.tokensUsed ?? 0).toLocaleString(), icon: Bot },
    { label: "Cost", value: `$${(data?.estimatedCostUsd ?? 0).toFixed(2)}`, icon: DollarSign },
  ];

  return (
    <Card variant="glass" className={cn(className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Bot className="h-4 w-4" />
          AI Usage
        </CardTitle>
        <CardDescription>Transcription and summary consumption</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          {metrics.map(({ label, value, icon: Icon }) => (
            <div key={label} className="rounded-lg border p-3">
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="text-xs">{label}</span>
              </div>
              {loading ? (
                <Skeleton className="mt-1.5 h-6 w-14" />
              ) : (
                <p className="mt-1 text-lg font-bold tabular-nums">{value}</p>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
