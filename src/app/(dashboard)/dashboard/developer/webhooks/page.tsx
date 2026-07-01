import { DashboardHeader } from "@/components/dashboard/dashboard-header";

export default function DeveloperWebhooksPage() {
  return (
    <div className="space-y-6">
      <DashboardHeader title="Webhooks" description="Event subscriptions and delivery history" />
      <p className="text-sm text-muted-foreground">
        Configure webhooks via the platform API or admin panel. Delivery logs available at{" "}
        <code>/api/platform/webhooks?view=events</code>.
      </p>
    </div>
  );
}
