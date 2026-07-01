"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { useOrganizationMemory } from "@/hooks/copilot";

export function KnowledgeTimeline() {
  const { timeline } = useOrganizationMemory();

  return (
    <ScrollArea className="h-[400px]">
      <div className="space-y-3">
        {timeline.isLoading && <p className="text-sm text-muted-foreground">Loading timeline...</p>}
        {(timeline.data as Array<{ id: string; chunkType: string; content: string; createdAt: string; source?: { title: string } }> | undefined)?.map((item) => (
          <div key={item.id} className="relative border-l-2 border-primary/30 pl-4">
            <p className="text-xs text-muted-foreground">
              {new Date(item.createdAt).toLocaleString()} · {item.chunkType}
            </p>
            <p className="text-sm font-medium">{item.source?.title ?? "Knowledge"}</p>
            <p className="text-sm text-muted-foreground line-clamp-2">{item.content}</p>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}
