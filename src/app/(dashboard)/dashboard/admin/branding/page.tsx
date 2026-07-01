"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useActiveOrganization, useBranding } from "@/hooks/enterprise";

export default function AdminBrandingPage() {
  const { organizationId } = useActiveOrganization();
  const { data, isLoading } = useBranding(organizationId);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Branding</h1>
      <Card>
        <CardHeader>
          <CardTitle>Organization appearance</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading ? (
            <Skeleton className="h-32 w-full" />
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>Primary color</Label>
                  <Input type="color" defaultValue={data?.primaryColor ?? "#6366f1"} disabled />
                </div>
                <div>
                  <Label>Accent color</Label>
                  <Input type="color" defaultValue={data?.accentColor ?? "#8b5cf6"} disabled />
                </div>
              </div>
              <p className="text-muted-foreground text-sm">White label: {data?.whiteLabel ? "Enabled" : "Disabled"}</p>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
