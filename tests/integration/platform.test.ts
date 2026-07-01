import { describe, expect, it } from "vitest";

describe("platform module exports", () => {
  it("exports platform services", async () => {
    const { platformService } = await import("@/services/platform.service");
    const { developerService } = await import("@/services/developer.service");
    const { oauthService, publicApiKeyService } = await import("@/services/oauth.service");
    const { apiService, sdkService } = await import("@/services/api.service");
    const { eventService } = await import("@/services/event.service");
    const { pluginService } = await import("@/services/plugin.service");
    const { marketplaceService, integrationService } = await import("@/services/integration.service");
    const { graphqlService } = await import("@/services/graphql.service");

    expect(platformService.getOverview).toBeTypeOf("function");
    expect(developerService.listApplications).toBeTypeOf("function");
    expect(oauthService.createApp).toBeTypeOf("function");
    expect(publicApiKeyService.create).toBeTypeOf("function");
    expect(apiService.checkRateLimit).toBeTypeOf("function");
    expect(sdkService.getClientInfo).toBeTypeOf("function");
    expect(eventService.publish).toBeTypeOf("function");
    expect(pluginService.install).toBeTypeOf("function");
    expect(marketplaceService.listListings).toBeTypeOf("function");
    expect(integrationService.list).toBeTypeOf("function");
    expect(graphqlService.execute).toBeTypeOf("function");
  });

  it("exports platform hooks", async () => {
    const hooks = await import("@/hooks/platform");
    expect(hooks.useApiKeys).toBeTypeOf("function");
    expect(hooks.useOAuthApps).toBeTypeOf("function");
    expect(hooks.useDeveloperPortal).toBeTypeOf("function");
    expect(hooks.useMarketplace).toBeTypeOf("function");
    expect(hooks.usePlugins).toBeTypeOf("function");
    expect(hooks.useIntegrations).toBeTypeOf("function");
    expect(hooks.useDeveloperAnalytics).toBeTypeOf("function");
  });

  it("exports SDK client", async () => {
    const { createNearMeetClient } = await import("@/platform/sdk/client");
    const client = createNearMeetClient({ baseUrl: "http://localhost:3000", apiKey: "test" });
    expect(client.organizations).toBeTypeOf("function");
  });
});
