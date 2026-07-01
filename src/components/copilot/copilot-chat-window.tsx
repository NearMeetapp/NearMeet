"use client";

import { useState } from "react";

import { StreamingResponse } from "@/components/ai/streaming-response";
import { CitationViewer } from "@/components/copilot/citation-viewer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useCopilot } from "@/hooks/copilot";
import type { CopilotCitation, CopilotMessageSummary } from "@/types/copilot.types";

export function CopilotChatWindow() {
  const { chat, isSending } = useCopilot();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<CopilotMessageSummary[]>([]);
  const [citations, setCitations] = useState<CopilotCitation[]>([]);
  const [conversationId, setConversationId] = useState<string>();

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || isSending) return;

    const userMsg: CopilotMessageSummary = {
      id: crypto.randomUUID(),
      role: "USER",
      content: input,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    const query = input;
    setInput("");

    try {
      const result = await chat.mutateAsync({
        message: query,
        conversationId,
      });
      if (result.conversationId) setConversationId(result.conversationId);
      if (result.message) setMessages((prev) => [...prev, result.message]);
      if (result.citations) setCitations(result.citations);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "ASSISTANT",
          content: "Sorry, I couldn't process that request. Please try again.",
          createdAt: new Date().toISOString(),
        },
      ]);
    }
  }

  return (
    <div className="flex h-[min(70vh,640px)] flex-col rounded-xl border border-border/60 bg-card/50">
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Ask about meetings, decisions, action items, or projects. I use your organization&apos;s knowledge base.
            </p>
          )}
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={msg.role === "USER" ? "ml-auto max-w-[85%] rounded-lg bg-primary/10 p-3" : "max-w-[90%] rounded-lg bg-muted/50 p-3"}
            >
              <StreamingResponse text={msg.content} />
            </div>
          ))}
        </div>
      </ScrollArea>
      {citations.length > 0 && (
        <div className="border-t border-border/60 p-3">
          <CitationViewer citations={citations} />
        </div>
      )}
      <form onSubmit={handleSend} className="flex gap-2 border-t border-border/60 p-3">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Copilot anything..."
          disabled={isSending}
        />
        <Button type="submit" disabled={isSending || !input.trim()}>
          {isSending ? "Thinking..." : "Send"}
        </Button>
      </form>
    </div>
  );
}
