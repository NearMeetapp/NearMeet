"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEntityGraph } from "@/hooks/copilot";

export function EntityGraphViewer() {
  const { data: graph, isLoading } = useEntityGraph();

  return (
    <Card variant="glass">
      <CardHeader>
        <CardTitle className="text-base">Knowledge Graph</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading && <p className="text-sm text-muted-foreground">Loading graph...</p>}
        {!isLoading && (
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-medium uppercase text-muted-foreground">Entities ({graph?.nodes.length ?? 0})</p>
              <ul className="space-y-1 text-sm">
                {graph?.nodes.slice(0, 20).map((n) => (
                  <li key={n.id} className="rounded border border-border/30 px-2 py-1">
                    <span className="text-xs text-muted-foreground">{n.entityType}</span> {n.name}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mb-2 text-xs font-medium uppercase text-muted-foreground">Relationships ({graph?.edges.length ?? 0})</p>
              <ul className="space-y-1 text-sm">
                {graph?.edges.slice(0, 20).map((e) => (
                  <li key={e.id} className="rounded border border-border/30 px-2 py-1 text-xs">
                    {e.sourceId.slice(0, 8)} → {e.relationType} → {e.targetId.slice(0, 8)}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
