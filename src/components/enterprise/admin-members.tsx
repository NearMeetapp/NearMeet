"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useActiveOrganization, useOrganizationMembers, useInviteMember } from "@/hooks/enterprise";
import { useState } from "react";

export function AdminMembersContent() {
  const { organizationId } = useActiveOrganization();
  const { data, isLoading } = useOrganizationMembers(organizationId);
  const invite = useInviteMember(organizationId ?? "");
  const [email, setEmail] = useState("");

  if (!organizationId) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Members</h1>
        <div className="flex gap-2">
          <Input
            placeholder="email@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-48"
          />
          <Button
            size="sm"
            disabled={!email || invite.isPending}
            onClick={() => {
              invite.mutate({ email });
              setEmail("");
            }}
          >
            Invite
          </Button>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Organization members</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-32 w-full" />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Wallet</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data?.items.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell>{m.displayName ?? "—"}</TableCell>
                    <TableCell className="font-mono text-xs">{m.walletAddress}</TableCell>
                    <TableCell>{m.role}</TableCell>
                    <TableCell>
                      <Badge variant={m.status === "ACTIVE" ? "default" : "secondary"}>{m.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
