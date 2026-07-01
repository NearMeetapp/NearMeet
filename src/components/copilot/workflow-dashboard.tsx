"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useWorkflow } from "@/hooks/copilot";

export function WorkflowDashboard() {
  const { workflows, runs, runWorkflow } = useWorkflow();

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card variant="glass">
        <CardHeader>
          <CardTitle className="text-base">Workflows</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {workflows.isLoading && <p className="text-sm text-muted-foreground">Loading...</p>}
          {workflows.data?.map((w) => (
            <div key={w.id} className="flex items-center justify-between rounded-lg border border-border/40 p-3">
              <div>
                <p className="font-medium text-sm">{w.name}</p>
                <p className="text-xs text-muted-foreground">{w.triggerType} · {w.runCount} runs</p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => runWorkflow.mutate(w.id)}
                disabled={runWorkflow.isPending}
              >
                Run
              </Button>
            </div>
          ))}
          {!workflows.isLoading && workflows.data?.length === 0 && (
            <p className="text-sm text-muted-foreground">No workflows yet. Post-meeting automation is created on first use.</p>
          )}
        </CardContent>
      </Card>

      <Card variant="glass">
        <CardHeader>
          <CardTitle className="text-base">Recent Runs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {runs.data?.map((r) => (
            <div key={r.id} className="rounded-lg border border-border/40 p-3 text-sm">
              <p className="font-medium">{r.workflowName}</p>
              <p className="text-xs text-muted-foreground">
                {r.status} · {r.stepCount} steps
              </p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
