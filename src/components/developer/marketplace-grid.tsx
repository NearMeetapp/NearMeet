"use client";

import { Button } from "@/components/ui/button";
import { useMarketplace, usePlugins } from "@/hooks/platform";

export function MarketplaceGrid() {
  const { data: listings, isLoading } = useMarketplace();
  const { install } = usePlugins();

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {isLoading && <p className="text-sm text-muted-foreground">Loading marketplace...</p>}
      {listings?.map((l) => (
        <div key={l.id} className="rounded-lg border border-border/40 p-4">
          {l.isFeatured && (
            <span className="text-xs font-medium text-primary">Featured</span>
          )}
          <p className="font-medium">{l.title}</p>
          <p className="text-xs text-muted-foreground">{l.category}</p>
          <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{l.summary}</p>
          <p className="mt-1 text-xs text-muted-foreground">{l.installCount} installs</p>
          <Button
            size="sm"
            className="mt-3"
            variant="outline"
            onClick={() => install.mutate(l.pluginId)}
            disabled={install.isPending}
          >
            Install
          </Button>
        </div>
      ))}
    </div>
  );
}
