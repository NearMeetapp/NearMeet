"use client";

interface PromptViewerProps {
  slug: string;
  content?: string;
}

export function PromptViewer({ slug, content }: PromptViewerProps) {
  if (!content) return null;
  return (
    <details className="text-xs">
      <summary className="cursor-pointer text-muted-foreground">Prompt: {slug}</summary>
      <pre className="mt-2 max-h-32 overflow-auto rounded bg-muted p-2 whitespace-pre-wrap">
        {content}
      </pre>
    </details>
  );
}
