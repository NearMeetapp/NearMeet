"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { MEETING_CODE_PLACEHOLDER } from "@/utils/meeting-code";

function authRedirect(path: string) {
  return `/auth/loading?redirect=${encodeURIComponent(path)}`;
}

type Mode = "start" | "join" | "verify";

const modes: { id: Mode; label: string; hint: string }[] = [
  { id: "start", label: "New meeting", hint: "Start an instant room" },
  { id: "join", label: "Join", hint: "Enter a meeting code" },
  { id: "verify", label: "Verify", hint: "Check on-chain proof" },
];

export function MeetingEntryHub({ className }: { className?: string }) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [mode, setMode] = React.useState<Mode>("start");
  const [code, setCode] = React.useState("");

  const go = (path: string) => {
    if (isAuthenticated) router.push(path);
    else router.push(authRedirect(path));
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = code.trim().toUpperCase();
    if (mode === "start") {
      go("/create-meeting?type=instant");
      return;
    }
    if (!trimmed) return;
    if (mode === "join") go(`/join-meeting?code=${encodeURIComponent(trimmed)}`);
    else router.push(`/verify?code=${encodeURIComponent(trimmed)}`);
  };

  return (
    <div
      className={cn(
        "overflow-hidden rounded-[16px] border border-[#d4d4d4] bg-white dark:border-white/10 dark:bg-[#141414]",
        className,
      )}
    >
      <div
        className="grid grid-cols-3 border-b border-[#e5e5e5] dark:border-white/10"
        role="tablist"
        aria-label="Meeting actions"
      >
        {modes.map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={mode === m.id}
            onClick={() => {
              setMode(m.id);
              setCode("");
            }}
            className={cn(
              "relative px-3 py-3.5 text-center text-[13px] font-medium transition-colors sm:py-4 sm:text-[14px]",
              mode === m.id
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {m.label}
            {mode === m.id && (
              <span className="absolute inset-x-3 -bottom-px h-[2px] rounded-full bg-[hsl(var(--near-brand))] sm:inset-x-6" />
            )}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="space-y-4 p-5 sm:p-6">
        <p className="text-[14px] text-muted-foreground">
          {modes.find((m) => m.id === mode)?.hint}
        </p>

        {mode === "start" ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button
              type="submit"
              className="h-11 flex-1 rounded-[10px] bg-[#171717] text-[14px] font-medium text-white hover:bg-black dark:bg-white dark:text-[#171717]"
            >
              Start instant meeting
              <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-11 rounded-[10px] border-[#d4d4d4] text-[14px] dark:border-white/15"
              onClick={() => go("/create-meeting?type=scheduled")}
            >
              Schedule instead
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder={MEETING_CODE_PLACEHOLDER}
              className="h-11 flex-1 rounded-[10px] border-[#d4d4d4] font-mono text-[14px] uppercase tracking-[0.18em] dark:border-white/15"
              autoComplete="off"
              aria-label={mode === "join" ? "Meeting code" : "Verification code"}
            />
            <Button
              type="submit"
              disabled={!code.trim()}
              className="h-11 rounded-[10px] bg-[#171717] px-6 text-[14px] font-medium text-white hover:bg-black disabled:opacity-40 dark:bg-white dark:text-[#171717]"
            >
              {mode === "join" ? "Join meeting" : "Verify"}
            </Button>
          </div>
        )}

        {mode === "verify" && (
          <p className="text-[12px] text-muted-foreground">
            Optional proof of meeting metadata.{" "}
            <Link href="/verify" className="underline underline-offset-2 hover:text-foreground">
              Learn more
            </Link>
          </p>
        )}
      </form>
    </div>
  );
}
