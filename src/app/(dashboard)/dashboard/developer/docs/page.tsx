import { ApiExplorer, GraphqlPlaygroundPlaceholder, SwaggerUiPlaceholder } from "@/components/developer";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";

export default function DeveloperDocsPage() {
  return (
    <div className="space-y-6">
      <DashboardHeader title="API Documentation" description="REST v1, GraphQL, and OpenAPI spec" />
      <ApiExplorer />
      <SwaggerUiPlaceholder />
      <GraphqlPlaygroundPlaceholder />
    </div>
  );
}
