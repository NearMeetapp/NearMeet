import "server-only";

import { prisma } from "@/lib/db";
import { apiService } from "@/services/api.service";

export const platformService = {
  async getSettings() {
    const settings = await prisma.platformSetting.findMany();
    return Object.fromEntries(settings.map((s) => [s.key, s.value]));
  },

  async setSetting(key: string, value: unknown) {
    return prisma.platformSetting.upsert({
      where: { key },
      update: { value: value as object },
      create: { key, value: value as object },
    });
  },

  async getOverview(organizationId: string) {
    const [apps, keys, webhooks, installs, apiStats] = await Promise.all([
      prisma.developerApplication.count({ where: { organizationId } }),
      prisma.publicApiKey.count({ where: { organizationId, revokedAt: null } }),
      prisma.organizationWebhook.count({ where: { organizationId, isActive: true } }),
      prisma.pluginInstallation.count({ where: { organizationId, status: { not: "REMOVED" } } }),
      apiService.getAnalytics(organizationId, 7),
    ]);
    return { apps, keys, webhooks, installs, apiStats };
  },
};
