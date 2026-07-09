import { PrismaClient } from "@prisma/client";

const MIGRATION_TABLES: Record<string, string[]> = {
  "20260630190000_step_18_platform": [
    "oauth_scopes",
    "oauth_applications",
    "oauth_tokens",
    "oauth_refresh_tokens",
    "developer_organizations",
    "developer_applications",
    "public_api_keys",
    "webhook_deliveries",
    "plugins",
    "plugin_versions",
    "plugin_installations",
    "marketplace_categories",
    "marketplace_listings",
    "marketplace_reviews",
    "integrations",
    "integration_connections",
    "developer_usage",
    "api_requests",
    "api_rate_limits",
    "api_analytics",
    "event_logs",
    "platform_settings",
  ],
  "20260630200000_step_19_saas": [
    "platform_admins",
    "subscription_plans",
    "organization_subscriptions",
    "subscription_features",
    "feature_limits",
    "usage_records",
    "invoice_items",
    "payments",
    "payment_methods",
    "billing_addresses",
    "coupons",
    "discounts",
    "promo_codes",
    "trials",
    "seat_assignments",
    "organization_usage",
    "storage_usage",
    "meeting_usage",
    "saas_ai_usage",
    "recording_usage",
    "bandwidth_usage",
    "audit_billing",
  ],
  "20260630210000_step_20_cloud": [
    "platform_regions",
    "cache_metrics",
    "workers",
    "queue_jobs",
    "worker_executions",
    "storage_buckets",
    "storage_objects",
    "runtime_configurations",
    "maintenance_windows",
    "incidents",
    "incident_timeline",
    "service_health",
    "metric_snapshots",
    "deployments",
    "releases",
  ],
};

const prisma = new PrismaClient();

async function tablesExist(names: string[]): Promise<string[]> {
  const rows = await prisma.$queryRaw<{ tablename: string }[]>`
    SELECT tablename FROM pg_tables
    WHERE schemaname = 'public' AND tablename = ANY(${names}::text[])
  `;
  const found = new Set(rows.map((r) => r.tablename));
  return names.filter((n) => !found.has(n));
}

async function main() {
  for (const [migration, tables] of Object.entries(MIGRATION_TABLES)) {
    const missing = await tablesExist(tables);
    console.log(`${migration}: missing=${missing.length ? missing.join(", ") : "none"}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
