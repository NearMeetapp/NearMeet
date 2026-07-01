"use client";

import { Bot, DollarSign, Sparkles } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAIUsage } from "@/hooks/ai/use-ai-usage";

export function AIUsageCard() {
  const { data, isLoading } = useAIUsage();

  const metrics = [
    { label: "Requests", value: data?.totalRequests ?? 0, icon: Bot },
    { label: "Summaries", value: data?.summaries ?? 0, icon: Sparkles },
    { label: "Tokens", value: (data?.totalTokens ?? 0).toLocaleString(), icon: Bot },
    { label: "Cost", value: `$${(data?.totalCostUsd ?? 0).toFixed(4)}`, icon: DollarSign },
  ];

  return (
    <Card variant="glass">
      <CardHeader>
        <CardTitle className="text-base">AI Usage</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          {metrics.map(({ label, value, icon: Icon }) => (
            <div key={label} className="rounded-lg border p-3">
              <div className="flex items-center gap-1 text-muted-foreground">
                <Icon className="h-3.5 w-3.5" />
                <span className="text-xs">{label}</span>
              </div>
              {isLoading ? (
                <Skeleton className="mt-1 h-6 w-14" />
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
