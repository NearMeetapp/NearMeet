"use client";

import { useActiveOrganization, useFeatureFlags } from "@/hooks/enterprise";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminFeatureFlagsPage() {
  const { organizationId } = useActiveOrganization();
  const { data, isLoading } = useFeatureFlags(organizationId);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Feature Flags</h1>
      <Card>
        <CardContent className="pt-6 space-y-3">
          {isLoading ? <Skeleton className="h-24" /> : data?.map((f) => (
            <div key={f.id} className="flex items-center justify-between">
              <div>
                <p className="font-medium text-sm">{f.key}</p>
                <p className="text-muted-foreground text-xs">{f.description}</p>
              </div>
              <Switch checked={f.enabled} disabled />
            </div>
          )) ?? <p className="text-muted-foreground text-sm">No feature flags configured</p>}
        </CardContent>
      </Card>
    </div>
  );
}
