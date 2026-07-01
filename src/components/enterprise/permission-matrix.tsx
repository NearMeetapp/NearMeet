"use client";

import { ALL_PERMISSIONS, ROLE_PERMISSIONS } from "@/lib/rbac/permissions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { usePermissions } from "@/hooks/enterprise";
import { useActiveOrganization } from "@/hooks/enterprise";
import { Badge } from "@/components/ui/badge";

export function PermissionMatrix() {
  const { organizationId } = useActiveOrganization();
  const { data: userPerms } = usePermissions(organizationId);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Roles & Permissions</h1>
      <p className="text-muted-foreground text-sm">
        Your role: <Badge>{userPerms?.role ?? "—"}</Badge>
      </p>
      <div className="grid gap-4 lg:grid-cols-2">
        {Object.entries(ROLE_PERMISSIONS).map(([role, perms]) => (
          <Card key={role}>
            <CardHeader>
              <CardTitle className="text-base">{role}</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="flex flex-wrap gap-1">
                {perms.map((p) => (
                  <li key={p}>
                    <Badge variant="outline" className="text-xs">
                      {p}
                    </Badge>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>All Permissions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {ALL_PERMISSIONS.map((p) => (
              <div key={p.code} className="text-sm">
                <span className="font-mono text-xs">{p.code}</span>
                <span className="text-muted-foreground ml-2">{p.name}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
