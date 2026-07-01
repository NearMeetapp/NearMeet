"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, Mail, UserPlus } from "lucide-react";

import { inviteToMeetingAction } from "@/actions/meeting.actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/lib/toast";
import type { MeetingInvitation } from "@/types/meeting.types";

interface MeetingInvitationsPanelProps {
  meetingId: string;
}

export function MeetingInvitationsPanel({ meetingId }: MeetingInvitationsPanelProps) {
  const queryClient = useQueryClient();
  const [email, setEmail] = React.useState("");
  const [wallet, setWallet] = React.useState("");
  const [message, setMessage] = React.useState("");

  const { data: invitations = [], isLoading } = useQuery({
    queryKey: ["invitations", meetingId],
    queryFn: async () => {
      const res = await fetch(`/api/invitations?meetingId=${meetingId}`);
      if (!res.ok) throw new Error("Failed to load invitations");
      const json = (await res.json()) as { data: MeetingInvitation[] };
      return json.data;
    },
  });

  const invite = useMutation({
    mutationFn: () =>
      inviteToMeetingAction({
        meetingId,
        emails: email ? [email] : undefined,
        walletAddresses: wallet ? [wallet] : undefined,
        message: message || undefined,
      }),
    onSuccess: () => {
      toast.success("Invitation sent");
      setEmail("");
      setWallet("");
      void queryClient.invalidateQueries({ queryKey: ["invitations", meetingId] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Failed to invite"),
  });

  const statusVariant = (status: string) => {
    if (status === "ACCEPTED") return "default";
    if (status === "DECLINED" || status === "EXPIRED") return "destructive";
    return "secondary";
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card variant="glass">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <UserPlus className="h-4 w-4" /> Send Invitations
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="invite-email">Email</Label>
            <Input id="invite-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="guest@example.com" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="invite-wallet">Wallet Address</Label>
            <Input id="invite-wallet" value={wallet} onChange={(e) => setWallet(e.target.value)} placeholder="user.near" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="invite-message">Message</Label>
            <Textarea id="invite-message" value={message} onChange={(e) => setMessage(e.target.value)} rows={2} />
          </div>
          <Button
            className="w-full"
            disabled={invite.isPending || (!email && !wallet)}
            onClick={() => invite.mutate()}
          >
            <Mail className="mr-2 h-4 w-4" />
            Send Invite
          </Button>
          <p className="text-xs text-muted-foreground">CSV bulk import — coming soon</p>
        </CardContent>
      </Card>

      <Card variant="glass">
        <CardHeader>
          <CardTitle className="text-base">Invitation Status</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading...</p>
          ) : invitations.length === 0 ? (
            <p className="text-sm text-muted-foreground">No invitations yet</p>
          ) : (
            <ul className="divide-y">
              {invitations.map((inv) => (
                <li key={inv.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p>{inv.email ?? inv.walletAddress ?? "Guest"}</p>
                    <button
                      type="button"
                      className="text-xs text-primary hover:underline"
                      onClick={() => {
                        void navigator.clipboard.writeText(inv.inviteLink);
                        toast.success("Invite link copied");
                      }}
                    >
                      <Copy className="mr-1 inline h-3 w-3" />
                      Copy link
                    </button>
                  </div>
                  <Badge variant={statusVariant(inv.status)}>{inv.status}</Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
