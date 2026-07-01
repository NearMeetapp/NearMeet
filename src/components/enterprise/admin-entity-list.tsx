"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useActiveOrganization } from "@/hooks/enterprise";

function useListHook(hook: (id: string | null) => { data?: Array<{ id: string; name: string; memberCount?: number; isArchived?: boolean }>; isLoading: boolean }) {
  const { organizationId } = useActiveOrganization();
  return hook(organizationId);
}

export function AdminEntityList({
  title,
  useHook,
}: {
  title: string;
  useHook: (id: string | null) => { data?: Array<{ id: string; name: string; memberCount?: number; isArchived?: boolean }>; isLoading: boolean };
}) {
  const { data, isLoading } = useListHook(useHook);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{title}</h1>
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : data?.length ? (
            <ul className="divide-y">
              {data.map((item) => (
                <li key={item.id} className="flex justify-between py-3 text-sm">
                  <span className="font-medium">{item.name}</span>
                  <span className="text-muted-foreground">
                    {item.memberCount != null ? `${item.memberCount} members` : item.isArchived ? "Archived" : ""}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground text-sm">No items yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
