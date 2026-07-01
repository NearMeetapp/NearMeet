"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useActiveOrganization, useApiTokens } from "@/hooks/enterprise";

export default function AdminApiTokensPage() {
  const { organizationId } = useActiveOrganization();
  const { data, isLoading } = useApiTokens(organizationId);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">API Tokens</h1>
      <Card>
        <CardContent className="pt-6">
          {isLoading ? <Skeleton className="h-24" /> : (
            <ul className="divide-y text-sm">
              {data?.map((t) => (
                <li key={t.id} className="flex justify-between py-2">
                  <span>{t.name}</span>
                  <span className="font-mono text-xs text-muted-foreground">{t.prefix}…</span>
                </li>
              ))}
              {!data?.length && <p className="text-muted-foreground">No API tokens</p>}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
