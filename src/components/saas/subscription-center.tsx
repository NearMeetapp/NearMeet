"use client";

import { useState } from "react";
import { ArrowUpCircle, CreditCard } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { UpgradeDialog } from "@/components/saas/upgrade-dialog";
import { useActiveOrganization } from "@/hooks/enterprise";
import { useCancelSubscription, useSubscription } from "@/hooks/saas";

export function SubscriptionCenterContent() {
  const { organizationId } = useActiveOrganization();
  const { data: subscription, isLoading } = useSubscription(organizationId);
  const cancel = useCancelSubscription(organizationId);
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  if (!organizationId) {
    return <p className="text-sm text-muted-foreground">Select an organization to manage billing.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Subscription Center</h1>
          <p className="text-sm text-muted-foreground">Manage plan, billing cycle, and cancellation</p>
        </div>
        <Button onClick={() => setUpgradeOpen(true)}>
          <ArrowUpCircle className="mr-2 h-4 w-4" />
          Upgrade
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Current plan
          </CardTitle>
          <CardDescription>Abstract billing — no payment provider connected</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : subscription ? (
            <>
              <div className="grid gap-2 sm:grid-cols-2">
                <div>
                  <p className="text-sm text-muted-foreground">Plan</p>
                  <p className="text-lg font-semibold">{subscription.planName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <p className="text-lg font-semibold capitalize">{subscription.status.toLowerCase()}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Seats</p>
                  <p className="font-medium">{subscription.seatCount}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Billing cycle</p>
                  <p className="font-medium capitalize">{subscription.billingCycle}</p>
                </div>
                {subscription.currentPeriodEnd && (
                  <div>
                    <p className="text-sm text-muted-foreground">Period ends</p>
                    <p className="font-medium">{new Date(subscription.currentPeriodEnd).toLocaleDateString()}</p>
                  </div>
                )}
                {subscription.trialEndsAt && (
                  <div>
                    <p className="text-sm text-muted-foreground">Trial ends</p>
                    <p className="font-medium">{new Date(subscription.trialEndsAt).toLocaleDateString()}</p>
                  </div>
                )}
              </div>
              {subscription.cancelAtPeriodEnd ? (
                <p className="text-sm text-amber-600">Cancellation scheduled at period end.</p>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={cancel.isPending}
                  onClick={() => cancel.mutate(false)}
                >
                  Cancel at period end
                </Button>
              )}
            </>
          ) : (
            <p className="text-muted-foreground">No subscription found. Contact support or upgrade to get started.</p>
          )}
        </CardContent>
      </Card>

      <UpgradeDialog
        open={upgradeOpen}
        onOpenChange={setUpgradeOpen}
        organizationId={organizationId}
        current={subscription}
      />
    </div>
  );
}
