import "server-only";

import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/rbac/check";
import { PERMISSIONS } from "@/lib/rbac/permissions";
import { eventService } from "@/services/event.service";

export const pluginService = {
  async listPublished() {
    return prisma.plugin.findMany({
      where: { status: "PUBLISHED" },
      include: { versions: { where: { isLatest: true }, take: 1 } },
      orderBy: { name: "asc" },
    });
  },

  async getBySlug(slug: string) {
    return prisma.plugin.findUnique({
      where: { slug },
      include: { versions: { orderBy: { createdAt: "desc" } } },
    });
  },

  async install(userId: string, organizationId: string, pluginId: string) {
    await requirePermission(userId, organizationId, PERMISSIONS.ORGANIZATION_MANAGE);
    const install = await prisma.pluginInstallation.upsert({
      where: { pluginId_organizationId: { pluginId, organizationId } },
      update: { status: "ENABLED", installedById: userId },
      create: { pluginId, organizationId, installedById: userId, status: "ENABLED" },
    });
    await eventService.publish("PluginInstalled", { pluginId, organizationId }, organizationId);
    return install;
  },

  async uninstall(userId: string, organizationId: string, pluginId: string) {
    await requirePermission(userId, organizationId, PERMISSIONS.ORGANIZATION_MANAGE);
    return prisma.pluginInstallation.update({
      where: { pluginId_organizationId: { pluginId, organizationId } },
      data: { status: "REMOVED" },
    });
  },

  async listInstalled(organizationId: string) {
    return prisma.pluginInstallation.findMany({
      where: { organizationId, status: { not: "REMOVED" } },
      include: { plugin: true },
    });
  },

  async updateSettings(organizationId: string, pluginId: string, settings: Record<string, unknown>) {
    return prisma.pluginInstallation.update({
      where: { pluginId_organizationId: { pluginId, organizationId } },
      data: { settingsJson: settings },
    });
  },
};

export const PLUGIN_MANIFEST_VERSION = "1.0";

export type PluginManifest = {
  name: string;
  version: string;
  permissions: string[];
  hooks: string[];
  settings?: Record<string, unknown>;
};
