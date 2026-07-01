"use client";

import { Button } from "@/components/ui/button";
import { useIntegrations } from "@/hooks/platform";

export function IntegrationManager() {
  const { data: integrations, connect, isLoading } = useIntegrations();

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {isLoading && <p className="text-sm text-muted-foreground">Loading integrations...</p>}
      {integrations?.map((i) => (
        <div key={i.id} className="rounded-lg border border-border/40 p-4">
          <p className="font-medium text-sm">{i.name}</p>
          <p className="text-xs text-muted-foreground">{i.provider}</p>
          <p className="mt-1 text-xs">{i.connected ? "Connected" : "Not connected"}</p>
          {!i.connected && (
            <Button size="sm" className="mt-2" variant="outline" onClick={() => connect.mutate(i.id)}>
              Connect
            </Button>
          )}
        </div>
      ))}
    </div>
  );
}
