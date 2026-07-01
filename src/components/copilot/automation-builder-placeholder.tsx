"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function AutomationBuilderPlaceholder() {
  return (
    <Card variant="glass" className="border-dashed">
      <CardHeader>
        <CardTitle className="text-base">Automation Builder</CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        Visual workflow builder coming soon. Use the API or workflow dashboard to run post-meeting automations today.
      </CardContent>
    </Card>
  );
}
