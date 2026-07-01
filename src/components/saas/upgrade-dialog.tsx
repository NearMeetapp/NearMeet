"use client";

import { useState } from "react";
import { Check, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { usePlans, useUpgradeSubscription } from "@/hooks/saas";
import type { SubscriptionSummary } from "@/types/saas.types";

function formatPrice(cents: number) {
  if (cents === 0) return "Custom";
  return `$${(cents / 100).toFixed(0)}/mo`;
}

type UpgradeDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  organizationId: string;
  current?: SubscriptionSummary | null;
};

export function UpgradeDialog({ open, onOpenChange, organizationId, current }: UpgradeDialogProps) {
  const { data: plans } = usePlans();
  const upgrade = useUpgradeSubscription(organizationId);
  const [selected, setSelected] = useState<string | null>(null);

  const handleUpgrade = async () => {
    if (!selected) return;
    await upgrade.mutateAsync(selected);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Upgrade your plan
          </DialogTitle>
          <DialogDescription>
            Choose a plan that fits your organization. Payment processing is abstract — upgrades apply immediately.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {plans?.map((plan) => {
            const isCurrent = current?.planSlug === plan.slug;
            const isSelected = selected === plan.slug;
            return (
              <button
                key={plan.slug}
                type="button"
                disabled={isCurrent}
                onClick={() => setSelected(plan.slug)}
                className={`rounded-lg border p-4 text-left transition-colors ${
                  isSelected ? "border-primary bg-primary/5" : "hover:border-muted-foreground/30"
                } ${isCurrent ? "opacity-60" : ""}`}
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold">{plan.name}</p>
                  {isCurrent && <Check className="h-4 w-4 text-primary" />}
                </div>
                <p className="text-2xl font-bold">{formatPrice(plan.priceMonthlyCents)}</p>
                <p className="text-xs text-muted-foreground capitalize">{plan.supportLevel} support</p>
                <ul className="mt-3 space-y-1 text-xs text-muted-foreground">
                  <li>{plan.limits.maxMeetings === -1 ? "Unlimited" : plan.limits.maxMeetings} meetings</li>
                  <li>{plan.limits.maxSeats === -1 ? "Unlimited" : plan.limits.maxSeats} seats</li>
                  <li>{plan.limits.aiCredits === -1 ? "Unlimited" : plan.limits.aiCredits} AI credits</li>
                </ul>
              </button>
            );
          })}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleUpgrade} disabled={!selected || upgrade.isPending}>
            {upgrade.isPending ? "Upgrading…" : "Confirm upgrade"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
