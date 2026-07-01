"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useApiKeys } from "@/hooks/platform";

export function ApiKeyManager() {
  const { data: keys, create, revoke, isLoading } = useApiKeys();
  const [name, setName] = useState("");
  const [rawKey, setRawKey] = useState<string | null>(null);

  async function handleCreate() {
    if (!name.trim()) return;
    const result = await create.mutateAsync({
      name,
      scopes: ["read:meetings", "read:organizations"],
    });
    setRawKey((result as { rawKey?: string }).rawKey ?? null);
    setName("");
  }

  return (
    <div className="space-y-4">
      {rawKey && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
          <p className="font-medium">Copy your API key now — it won&apos;t be shown again:</p>
          <code className="mt-1 block break-all">{rawKey}</code>
        </div>
      )}
      <div className="flex gap-2">
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Key name" />
        <Button onClick={handleCreate} disabled={create.isPending}>Create Key</Button>
      </div>
      <div className="space-y-2">
        {isLoading && <p className="text-sm text-muted-foreground">Loading keys...</p>}
        {keys?.map((k) => (
          <div key={k.id} className="flex items-center justify-between rounded-lg border border-border/40 p-3 text-sm">
            <div>
              <p className="font-medium">{k.name}</p>
              <p className="text-xs text-muted-foreground">{k.prefix}… · {k.scopes.join(", ")}</p>
            </div>
            <Button size="sm" variant="outline" onClick={() => revoke.mutate(k.id)}>Revoke</Button>
          </div>
        ))}
      </div>
    </div>
  );
}
