"use client";

import { memo, useState } from "react";
import dynamic from "next/dynamic";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useInvitations } from "@/hooks/communication";
import { toast } from "@/lib/toast";

const EmailPreview = dynamic(
  () => import("@/components/communication/email-preview").then((m) => ({ default: m.EmailPreview })),
  { ssr: false, loading: () => <p className="text-sm text-muted-foreground">Loading preview…</p> },
);

export interface InvitationDialogProps {
  meetingId: string;
  meetingTitle: string;
}

export const InvitationDialog = memo(function InvitationDialog({ meetingId, meetingTitle }: InvitationDialogProps) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const { invite } = useInvitations(meetingId);

  const onSend = () => {
    if (!email) return;
    invite.mutate(
      { emails: [email], message: message || undefined },
      {
        onSuccess: () => {
          toast.success("Invitation email queued");
          setEmail("");
          setOpen(false);
        },
        onError: (e) => toast.error(e instanceof Error ? e.message : "Failed to send"),
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">Send invitation</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite to {meetingTitle}</DialogTitle>
          <DialogDescription>Send a calendar invitation with RSVP links.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="invite-email">Email</Label>
            <Input id="invite-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="invite-msg">Message</Label>
            <Textarea id="invite-msg" value={message} onChange={(e) => setMessage(e.target.value)} rows={3} />
          </div>
          <EmailPreview meetingTitle={meetingTitle} />
          <Button onClick={onSend} disabled={invite.isPending || !email}>
            Send invitation
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
});

export const MeetingInvitePreview = EmailPreview;
