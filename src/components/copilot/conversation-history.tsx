"use client";

import { Pin, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useConversation } from "@/hooks/copilot";

export function ConversationHistory() {
  const { conversations, remove } = useConversation();

  return (
    <ScrollArea className="h-[400px]">
      <div className="space-y-2">
        {conversations.isLoading && (
          <p className="text-sm text-muted-foreground">Loading conversations...</p>
        )}
        {conversations.data?.map((c) => (
          <div
            key={c.id}
            className="flex items-center justify-between rounded-lg border border-border/40 p-3"
          >
            <div>
              <p className="text-sm font-medium">{c.title}</p>
              <p className="text-xs text-muted-foreground">
                {c.messageCount} messages · {new Date(c.updatedAt).toLocaleDateString()}
              </p>
            </div>
            <div className="flex gap-1">
              {c.isPinned && <Pin className="h-4 w-4 text-primary" />}
              <Button
                size="icon"
                variant="ghost"
                onClick={() => remove.mutate(c.id)}
                aria-label="Delete conversation"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}
