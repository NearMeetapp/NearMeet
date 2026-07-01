"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useActiveOrganization } from "@/hooks/enterprise";
import { useInvoices } from "@/hooks/saas";

function formatMoney(cents: number, currency: string) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);
}

export function BillingHistoryContent() {
  const { organizationId } = useActiveOrganization();
  const { data: invoices, isLoading } = useInvoices(organizationId);

  if (!organizationId) {
    return <p className="text-sm text-muted-foreground">Select an organization to view invoices.</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Billing History</h1>
        <p className="text-sm text-muted-foreground">Invoices and payment records</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Invoices</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-32 w-full" />
          ) : invoices?.length ? (
            <div className="divide-y">
              {invoices.map((inv) => (
                <div key={inv.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-medium">{inv.number}</p>
                    <p className="text-muted-foreground">{new Date(inv.issuedAt).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatMoney(inv.amountCents, inv.currency)}</p>
                    <p className="capitalize text-muted-foreground">{inv.status.toLowerCase()}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No invoices yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
