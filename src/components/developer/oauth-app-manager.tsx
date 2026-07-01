"use client";

import { useOAuthApps } from "@/hooks/platform";

export function OAuthAppManager() {
  const { data: apps, isLoading } = useOAuthApps();

  return (
    <div className="space-y-2">
      {isLoading && <p className="text-sm text-muted-foreground">Loading OAuth apps...</p>}
      {apps?.map((app) => (
        <div key={app.id} className="rounded-lg border border-border/40 p-3 text-sm">
          <p className="font-medium">{app.name}</p>
          <p className="text-xs text-muted-foreground">Client ID: {app.clientId}</p>
          <p className="text-xs text-muted-foreground">Scopes: {app.scopes.join(", ")}</p>
          <p className="text-xs text-muted-foreground">Status: {app.status}</p>
        </div>
      ))}
      {!isLoading && apps?.length === 0 && (
        <p className="text-sm text-muted-foreground">No OAuth applications yet.</p>
      )}
    </div>
  );
}
