"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useActiveOrganization } from "@/hooks/enterprise";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";

export default function AdminWebhooksPage() {
  const { organizationId } = useActiveOrganization();
  const { data } = useQuery({
    queryKey: ["webhooks", organizationId],
    queryFn: () => apiFetch(`/api/webhooks?organizationId=${organizationId}`),
    enabled: !!organizationId,
  });

  const webhooks = data as Array<{ id: string; url: string; isActive: boolean }> | undefined;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Webhooks</h1>
      <Card>
        <CardContent className="pt-6 text-sm">
          {webhooks?.length ? webhooks.map((w) => (
            <div key={w.id} className="py-2 border-b last:border-0">
              <p className="font-mono text-xs">{w.url}</p>
              <p className="text-muted-foreground">{w.isActive ? "Active" : "Inactive"}</p>
            </div>
          )) : <p className="text-muted-foreground">No webhooks configured</p>}
        </CardContent>
      </Card>
    </div>
  );
}
