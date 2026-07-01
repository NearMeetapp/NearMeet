"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useActiveOrganization } from "@/hooks/enterprise";
import { useInviteSeat } from "@/hooks/saas";

export function SeatManagerContent() {
  const { organizationId } = useActiveOrganization();
  const invite = useInviteSeat(organizationId);
  const [email, setEmail] = useState("");

  if (!organizationId) {
    return <p className="text-sm text-muted-foreground">Select an organization to manage seats.</p>;
  }

  const handleInvite = async () => {
    if (!email.trim()) return;
    await invite.mutateAsync(email.trim());
    setEmail("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Seat Manager</h1>
        <p className="text-sm text-muted-foreground">Invite, assign, and manage licensed seats</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Invite seat</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-2">
          <Input
            type="email"
            placeholder="colleague@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Button onClick={handleInvite} disabled={invite.isPending || !email.trim()}>
            <UserPlus className="mr-2 h-4 w-4" />
            Invite
          </Button>
        </CardContent>
      </Card>
      <p className="text-xs text-muted-foreground">
        Pending invitations appear as PENDING seat assignments. Assign seats from the members admin panel.
      </p>
    </div>
  );
}
