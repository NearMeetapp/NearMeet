import dynamic from "next/dynamic";

const AnalyticsPageContent = dynamic(
  () =>
    import("@/components/dashboard/analytics-page-content").then((m) => m.AnalyticsPageContent),
  { loading: () => <div className="page-container py-8"><div className="h-96 animate-pulse rounded-xl bg-muted" /></div> },
);

export default function AnalyticsPage() {
  return <AnalyticsPageContent />;
}
