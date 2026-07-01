import "server-only";

import { prisma } from "@/lib/db";
import type { MarketplaceListingSummary } from "@/types/platform.types";

const INTEGRATION_PROVIDERS = [
  "github", "gitlab", "jira", "linear", "notion", "slack", "discord",
  "google-drive", "dropbox", "onedrive", "google-calendar", "outlook",
  "zoom-import", "teams-import", "asana", "trello", "figma", "miro",
  "zapier", "make", "n8n", "webhook",
] as const;

export const marketplaceService = {
  async listCategories() {
    return prisma.marketplaceCategory.findMany({ orderBy: { sortOrder: "asc" } });
  },

  async listListings(categorySlug?: string): Promise<MarketplaceListingSummary[]> {
    const listings = await prisma.marketplaceListing.findMany({
      where: categorySlug ? { category: { slug: categorySlug } } : {},
      include: { category: true, plugin: true },
      orderBy: [{ isFeatured: "desc" }, { installCount: "desc" }],
    });
    return listings.map((l) => ({
      id: l.id,
      pluginId: l.pluginId,
      title: l.title,
      summary: l.summary,
      category: l.category.name,
      pluginSlug: l.plugin.slug,
      installCount: l.installCount,
      isFeatured: l.isFeatured,
    }));
  },

  async getListing(id: string) {
    return prisma.marketplaceListing.findUnique({
      where: { id },
      include: { plugin: { include: { versions: true } }, category: true, reviews: true },
    });
  },

  async ensureCategories() {
    const categories = [
      { slug: "ai", name: "AI", sortOrder: 1 },
      { slug: "automation", name: "Automation", sortOrder: 2 },
      { slug: "meeting-tools", name: "Meeting Tools", sortOrder: 3 },
      { slug: "analytics", name: "Analytics", sortOrder: 4 },
      { slug: "themes", name: "Themes", sortOrder: 5 },
      { slug: "developer", name: "Developer", sortOrder: 6 },
      { slug: "integrations", name: "Integrations", sortOrder: 7 },
    ];
    for (const cat of categories) {
      await prisma.marketplaceCategory.upsert({
        where: { slug: cat.slug },
        update: {},
        create: cat,
      });
    }
  },
};

export const integrationService = {
  async ensureProviders() {
    for (const slug of INTEGRATION_PROVIDERS) {
      await prisma.integration.upsert({
        where: { slug },
        update: {},
        create: {
          slug,
          name: slug.split("-").map((w) => w[0]!.toUpperCase() + w.slice(1)).join(" "),
          provider: slug,
          description: `${slug} integration for NearMeet`,
          isActive: true,
        },
      });
    }
  },

  async list(organizationId?: string) {
    const integrations = await prisma.integration.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    });
    if (!organizationId) {
      return integrations.map((i) => ({
        id: i.id,
        slug: i.slug,
        name: i.name,
        provider: i.provider,
        description: i.description ?? undefined,
        isActive: i.isActive,
      }));
    }
    const connections = await prisma.integrationConnection.findMany({
      where: { organizationId },
    });
    const connMap = new Map(connections.map((c) => [c.integrationId, c]));
    return integrations.map((i) => {
      const conn = connMap.get(i.id);
      return {
        id: i.id,
        slug: i.slug,
        name: i.name,
        provider: i.provider,
        description: i.description ?? undefined,
        isActive: i.isActive,
        connected: conn?.status === "CONNECTED",
        status: conn?.status,
      };
    });
  },

  async connect(organizationId: string, integrationId: string, settings?: Record<string, unknown>) {
    return prisma.integrationConnection.upsert({
      where: { integrationId_organizationId: { integrationId, organizationId } },
      update: { status: "CONNECTED", settingsJson: settings, lastSyncAt: new Date(), errorMessage: null },
      create: { integrationId, organizationId, status: "CONNECTED", settingsJson: settings, lastSyncAt: new Date() },
    });
  },

  async disconnect(organizationId: string, integrationId: string) {
    return prisma.integrationConnection.update({
      where: { integrationId_organizationId: { integrationId, organizationId } },
      data: { status: "DISCONNECTED", accessToken: null, refreshToken: null },
    });
  },

  async sync(organizationId: string, integrationId: string) {
    const conn = await prisma.integrationConnection.findUniqueOrThrow({
      where: { integrationId_organizationId: { integrationId, organizationId } },
      include: { integration: true },
    });
    await prisma.integrationConnection.update({
      where: { id: conn.id },
      data: { status: "SYNCING" },
    });
    await prisma.integrationConnection.update({
      where: { id: conn.id },
      data: { status: "CONNECTED", lastSyncAt: new Date() },
    });
    return { synced: true, provider: conn.integration.provider };
  },
};
