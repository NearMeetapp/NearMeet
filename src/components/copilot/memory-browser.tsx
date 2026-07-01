"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useOrganizationMemory } from "@/hooks/copilot";

export function MemoryBrowser() {
  const { sources } = useOrganizationMemory();

  return (
    <Card variant="glass">
      <CardHeader>
        <CardTitle className="text-base">Organizational Memory</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[300px]">
          <div className="space-y-2">
            {(sources.data as Array<{ id: string; title: string; type: string; indexedAt?: string; _count?: { chunks: number } }> | undefined)?.map((s) => (
              <div key={s.id} className="rounded-lg border border-border/40 p-3 text-sm">
                <p className="font-medium">{s.title}</p>
                <p className="text-xs text-muted-foreground">
                  {s.type} · {s._count?.chunks ?? 0} chunks
                  {s.indexedAt ? ` · indexed ${new Date(s.indexedAt).toLocaleDateString()}` : ""}
                </p>
              </div>
            ))}
            {!sources.isLoading && (!sources.data || sources.data.length === 0) && (
              <p className="text-sm text-muted-foreground">
                No knowledge indexed yet. Index meetings to build organizational memory.
              </p>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
