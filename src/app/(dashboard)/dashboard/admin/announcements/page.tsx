"use client";

import { useActiveOrganization, useAnnouncements } from "@/hooks/enterprise";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminAnnouncementsPage() {
  const { organizationId } = useActiveOrganization();
  const { data, isLoading } = useAnnouncements(organizationId);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Announcements</h1>
      {isLoading ? <Skeleton className="h-32" /> : data?.map((a) => (
        <Card key={a.id}>
          <CardHeader>
            <CardTitle className="text-base">{a.title}{a.isPinned && " 📌"}</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">{a.body}</CardContent>
        </Card>
      )) ?? <p className="text-muted-foreground text-sm">No announcements</p>}
    </div>
  );
}
