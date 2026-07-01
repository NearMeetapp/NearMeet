"use client";

interface StreamingResponseProps {
  text: string;
  isStreaming?: boolean;
  className?: string;
}

export function StreamingResponse({ text, isStreaming, className }: StreamingResponseProps) {
  return (
    <div className={className}>
      <p className="whitespace-pre-wrap text-sm leading-relaxed">{text}</p>
      {isStreaming && (
        <span className="ml-0.5 inline-block h-4 w-1 animate-pulse bg-primary" aria-hidden />
      )}
    </div>
  );
}
