"use client";

import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface ActionItemsTableProps {
  items?: Array<{
    id: string;
    title: string;
    owner?: string | null;
    priority: string;
    status: string;
    confidence?: number | null;
  }>;
  loading?: boolean;
}

export function ActionItemsTable({ items = [], loading }: ActionItemsTableProps) {
  if (loading) return <Skeleton className="h-32 w-full" />;
  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">No action items yet.</p>;
  }

  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div key={item.id} className="rounded-lg border p-2 text-sm">
          <div className="flex items-start justify-between gap-2">
            <p className="font-medium">{item.title}</p>
            <Badge variant="outline" className="text-[10px]">{item.priority}</Badge>
          </div>
          {item.owner && (
            <p className="mt-1 text-xs text-muted-foreground">Owner: {item.owner}</p>
          )}
          <div className="mt-1 flex gap-2 text-xs text-muted-foreground">
            <span>{item.status}</span>
            {item.confidence != null && (
              <span>{Math.round(item.confidence * 100)}% confidence</span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
