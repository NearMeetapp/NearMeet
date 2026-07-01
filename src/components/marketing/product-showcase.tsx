import { Bot, Mic, MicOff, ShieldCheck, Video, VideoOff } from "lucide-react";

export function ProductShowcase() {
  return (
    <div className="relative mx-auto max-w-5xl">
      <div className="absolute -inset-4 rounded-2xl bg-gradient-to-b from-[hsl(var(--near-brand)/0.08)] to-transparent blur-2xl" />
      <div className="elevated-card relative overflow-hidden rounded-2xl border-border/80 shadow-lg">
        {/* Trust strip */}
        <div className="flex flex-wrap items-center gap-3 border-b border-border/60 bg-muted/40 px-4 py-2.5 text-xs">
          <span className="font-medium text-foreground">Q4 Planning Sync</span>
          <span className="text-muted-foreground">·</span>
          <span className="trust-pill">
            <ShieldCheck className="h-3 w-3 text-success" />
            Verified on NEAR
          </span>
          <span className="text-muted-foreground">·</span>
          <span className="font-mono text-muted-foreground">7FH3K-9DLS</span>
        </div>

        <div className="grid min-h-[320px] bg-[hsl(222_47%_8%)] md:grid-cols-[1fr_220px]">
          {/* Video grid mock */}
          <div className="grid grid-cols-2 gap-2 p-3 md:grid-cols-3 md:p-4">
            {[
              { name: "alice.near", active: true },
              { name: "bob.near", active: false },
              { name: "carol.near", active: true },
              { name: "dave.near", active: false },
              { name: "eve.near", active: true },
              { name: "+2", active: false, muted: true },
            ].map((tile) => (
              <div
                key={tile.name}
                className={`relative flex aspect-video items-end rounded-lg p-2 ${
                  tile.active
                    ? "bg-gradient-to-br from-primary/40 to-[hsl(var(--near-brand)/0.3)] ring-2 ring-primary/50"
                    : "bg-muted/20"
                }`}
              >
                <span className="truncate text-xs font-medium text-white/90">{tile.name}</span>
                {tile.active && (
                  <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-success" />
                )}
              </div>
            ))}
          </div>

          {/* AI sidecar mock */}
          <div className="border-t border-border/20 bg-[hsl(222_47%_10%)] p-3 md:border-l md:border-t-0">
            <div className="flex items-center gap-2 text-xs font-medium text-white/80">
              <Bot className="h-4 w-4 text-[hsl(var(--near-brand))]" />
              AI Assistant
            </div>
            <div className="mt-3 space-y-2">
              <div className="rounded-md bg-white/5 p-2 text-[11px] leading-relaxed text-white/60">
                <span className="font-medium text-white/80">Summary so far:</span>
                <br />
                Team aligned on Q4 roadmap priorities. Action: finalize budget by Friday.
              </div>
              <div className="rounded-md bg-white/5 p-2 text-[11px] text-white/50">
                <span className="text-white/70">Action item</span>
                <br />
                Review NEAR integration — @alice.near
              </div>
            </div>
          </div>
        </div>

        {/* Control bar mock */}
        <div className="flex items-center justify-center gap-3 border-t border-border/60 bg-[hsl(222_47%_6%)] px-4 py-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white">
            <Mic className="h-4 w-4" />
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white">
            <Video className="h-4 w-4" />
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-destructive/80 text-white">
            <span className="text-xs font-medium">Leave</span>
          </div>
          <div className="hidden h-9 w-9 items-center justify-center rounded-full bg-white/5 text-white/40 sm:flex">
            <MicOff className="h-4 w-4" />
          </div>
          <div className="hidden h-9 w-9 items-center justify-center rounded-full bg-white/5 text-white/40 sm:flex">
            <VideoOff className="h-4 w-4" />
          </div>
        </div>
      </div>
    </div>
  );
}
