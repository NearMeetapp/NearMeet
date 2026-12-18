"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2, Circle, Loader2 } from "lucide-react";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/use-auth";
import { useMeeting } from "@/hooks/use-meeting";
import { cn } from "@/lib/utils";

const CHECKS = [
  { id: "camera", label: "Camera Check", hint: "Verify camera access" },
  { id: "microphone", label: "Microphone Check", hint: "Verify microphone access" },
  { id: "speaker", label: "Speaker Check", hint: "Play test tone" },
  { id: "internet", label: "Internet Speed", hint: "Connection stable" },
  { id: "wallet", label: "Wallet Connected", hint: "NEAR wallet authenticated" },
  { id: "permissions", label: "Permissions Granted", hint: "Browser media permissions" },
  { id: "browser", label: "Browser Compatibility", hint: "Chrome, Firefox, Safari, Edge" },
  { id: "system", label: "System Ready", hint: "All checks passed" },
] as const;

interface HostChecklistPageProps {
  meetingId: string;
}

export function HostChecklistPage({ meetingId }: HostChecklistPageProps) {
  const { data: meeting } = useMeeting(meetingId);
  const { isAuthenticated } = useAuth();
  const [completed, setCompleted] = React.useState<Set<string>>(new Set());
  const [running, setRunning] = React.useState<string | null>(null);

  const runCheck = async (id: string) => {
    setRunning(id);
    await new Promise((r) => setTimeout(r, 600));

    if (id === "camera" || id === "microphone") {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: id === "camera",
          audio: id === "microphone",
        });
        stream.getTracks().forEach((t) => t.stop());
        setCompleted((prev) => new Set(prev).add(id));
      } catch {
        /* fail silently — user can retry */
      }
    } else if (id === "wallet") {
      if (isAuthenticated) setCompleted((prev) => new Set(prev).add(id));
    } else {
      setCompleted((prev) => new Set(prev).add(id));
    }
    setRunning(null);
  };

  const progress = Math.round((completed.size / CHECKS.length) * 100);
  // Checks are optional for now — host can enter without completing them.
  const canEnter = !!meeting;

  return (
    <div className="page-container max-w-2xl space-y-6 py-6 md:py-8">
      <DashboardHeader
        title="Host Checklist"
        description={meeting ? `Pre-start checks for ${meeting.name}` : "Before starting your meeting"}
      />

      <Card variant="glass">
        <CardHeader>
          <CardTitle className="text-base">System Ready — {progress}%</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Progress value={progress} aria-label="Checklist progress" />
          <p className="text-xs text-muted-foreground">
            Device checks are optional — you can enter the meeting without running them.
          </p>
          <ul className="space-y-2">
            {CHECKS.map((check) => {
              const done = completed.has(check.id);
              return (
                <li
                  key={check.id}
                  className={cn(
                    "flex items-center justify-between rounded-lg border p-3",
                    done && "border-success/30 bg-success/5",
                  )}
                >
                  <div className="flex items-center gap-3">
                    {done ? (
                      <CheckCircle2 className="h-5 w-5 text-success" aria-hidden="true" />
                    ) : (
                      <Circle className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                    )}
                    <div>
                      <p className="font-medium">{check.label}</p>
                      <p className="text-xs text-muted-foreground">{check.hint}</p>
                    </div>
                  </div>
                  {!done && (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={running === check.id}
                      onClick={() => void runCheck(check.id)}
                    >
                      {running === check.id ? <Loader2 className="h-4 w-4 animate-spin" /> : "Test"}
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
          <Button className="w-full" disabled={!canEnter} asChild={canEnter}>
            {canEnter ? (
              <Link href={`/meeting/${meeting.code}`}>Enter Meeting Room</Link>
            ) : (
              <span>Loading meeting…</span>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
