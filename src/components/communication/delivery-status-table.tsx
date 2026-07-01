"use client";

import { memo } from "react";
import { useQuery } from "@tanstack/react-query";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export interface DeliveryStatusTableProps {
  meetingId: string;
}

export const DeliveryStatusTable = memo(function DeliveryStatusTable({ meetingId }: DeliveryStatusTableProps) {
  const { data = [], isLoading } = useQuery({
    queryKey: ["email-status", meetingId],
    queryFn: async () => {
      const res = await fetch(`/api/email/status?meetingId=${meetingId}`);
      if (!res.ok) return [];
      const json = (await res.json()) as { data: Array<{ toEmail: string; subject: string; status: string; createdAt: string }> };
      return json.data;
    },
  });

  return (
    <Card variant="glass">
      <CardHeader>
        <CardTitle className="text-base">Email delivery</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : data.length === 0 ? (
          <p className="text-sm text-muted-foreground">No emails sent yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>To</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((row) => (
                <TableRow key={`${row.toEmail}-${row.createdAt}`}>
                  <TableCell>{row.toEmail}</TableCell>
                  <TableCell className="max-w-[200px] truncate">{row.subject}</TableCell>
                  <TableCell><Badge variant="outline">{row.status}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
});
