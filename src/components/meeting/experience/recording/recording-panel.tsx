"use client";

import { memo, useState } from "react";
import { Circle, Square } from "lucide-react";

import {
  formatRecordingDuration,
  useRecording,
  useRecordingStatus,
} from "@/hooks/meeting/experience/use-recording";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const RecordingPanel = memo(function RecordingPanel({ className }: { className?: string }) {
  const { status, durationSecs, error } = useRecordingStatus();
  const { canRecord, startRecording, stopRecording, isPending } = useRecording();
  const [confirmStop, setConfirmStop] = useState(false);

  if (!canRecord) {
    return (
      <p className={cn("text-sm text-muted-foreground", className)}>
        Only the meeting host can manage recordings.
      </p>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      <div className="rounded-lg border bg-muted/30 p-4">
        <p className="text-sm font-medium">Status</p>
        <p className="mt-1 capitalize text-muted-foreground">{status.replace("_", " ")}</p>
        {(status === "recording" || status === "starting") && (
          <p className="mt-2 font-mono text-lg">{formatRecordingDuration(durationSecs)}</p>
        )}
        {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
      </div>

      <div className="flex gap-2">
        {status === "idle" || status === "completed" || status === "failed" ? (
          <Button type="button" onClick={startRecording} disabled={isPending}>
            <Circle className="mr-2 h-4 w-4 fill-current text-red-500" aria-hidden />
            Start recording
          </Button>
        ) : (
          <Button
            type="button"
            variant="destructive"
            onClick={() => setConfirmStop(true)}
            disabled={isPending || status === "stopping" || status === "processing"}
          >
            <Square className="mr-2 h-4 w-4 fill-current" aria-hidden />
            Stop recording
          </Button>
        )}
      </div>

      <div className="rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
        <p className="font-medium text-foreground">Recording history</p>
        <p className="mt-1">Past recordings will appear here in a future release.</p>
      </div>

      <AlertDialog open={confirmStop} onOpenChange={setConfirmStop}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Stop recording?</AlertDialogTitle>
            <AlertDialogDescription>
              The recording will be processed and saved to the meeting. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                stopRecording();
                setConfirmStop(false);
              }}
            >
              Stop recording
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
});
