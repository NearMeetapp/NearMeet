"use client";

import { memo } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useRSVP, useReminder } from "@/hooks/communication";
import { toast } from "@/lib/toast";

export interface RSVPDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invitationId: string;
}

export const RSVPDialog = memo(function RSVPDialog({ open, onOpenChange, invitationId }: RSVPDialogProps) {
  const { updateRsvp } = useRSVP();

  const respond = (status: "ACCEPTED" | "MAYBE" | "DECLINED") => {
    updateRsvp.mutate(
      { invitationId, status },
      {
        onSuccess: () => {
          toast.success(`RSVP: ${status.toLowerCase()}`);
          onOpenChange(false);
        },
        onError: (e) => toast.error(e instanceof Error ? e.message : "RSVP failed"),
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Respond to invitation</DialogTitle>
          <DialogDescription>Let the host know if you can attend.</DialogDescription>
        </DialogHeader>
        <div className="flex gap-2">
          <Button onClick={() => respond("ACCEPTED")}>Accept</Button>
          <Button variant="secondary" onClick={() => respond("MAYBE")}>Maybe</Button>
          <Button variant="outline" onClick={() => respond("DECLINED")}>Decline</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
});

export const MeetingAttendanceCard = memo(function MeetingAttendanceCard({ meetingId }: { meetingId: string }) {
  const { rsvpList } = useRSVP(meetingId);
  const rows = (rsvpList.data ?? []) as Array<{ status: string; email?: string | null }>;

  return (
    <div className="rounded-lg border bg-muted/20 p-4 text-sm">
      <p className="font-medium">RSVP summary</p>
      {rows.length === 0 ? (
        <p className="mt-2 text-muted-foreground">No responses yet.</p>
      ) : (
        <ul className="mt-2 space-y-1">
          {rows.map((r, i) => (
            <li key={i}>{r.email ?? "Guest"} — {r.status}</li>
          ))}
        </ul>
      )}
    </div>
  );
});

export const ReminderDialog = memo(function ReminderDialog({
  meetingId,
  emails,
}: {
  meetingId: string;
  emails: string[];
}) {
  const { sendReminder } = useReminder(meetingId);
  return (
    <Button
      size="sm"
      variant="outline"
      disabled={sendReminder.isPending || emails.length === 0}
      onClick={() =>
        sendReminder.mutate(emails, {
          onSuccess: () => toast.success("Reminder sent"),
          onError: (e) => toast.error(e instanceof Error ? e.message : "Failed"),
        })
      }
    >
      Send reminder now
    </Button>
  );
});
