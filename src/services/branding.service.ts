import "server-only";

import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/rbac/check";
import { PERMISSIONS } from "@/lib/rbac/permissions";
import type { BrandingConfig } from "@/types/enterprise.types";

export const brandingService = {
  async get(organizationId: string): Promise<BrandingConfig> {
    const branding = await prisma.organizationBranding.findUnique({ where: { organizationId } });
    return {
      logoUrl: branding?.logoUrl ?? null,
      faviconUrl: branding?.faviconUrl ?? null,
      primaryColor: branding?.primaryColor ?? "#6366f1",
      accentColor: branding?.accentColor ?? "#8b5cf6",
      emailHeaderUrl: branding?.emailHeaderUrl ?? null,
      whiteLabel: branding?.whiteLabel ?? false,
    };
  },

  async update(
    userId: string,
    organizationId: string,
    input: Partial<BrandingConfig & { customThemeJson?: Record<string, unknown> }>,
  ) {
    await requirePermission(userId, organizationId, PERMISSIONS.ORGANIZATION_MANAGE);
    return prisma.organizationBranding.upsert({
      where: { organizationId },
      create: {
        organizationId,
        logoUrl: input.logoUrl,
        faviconUrl: input.faviconUrl,
        primaryColor: input.primaryColor ?? "#6366f1",
        accentColor: input.accentColor ?? "#8b5cf6",
        emailHeaderUrl: input.emailHeaderUrl,
        whiteLabel: input.whiteLabel ?? false,
        customThemeJson: input.customThemeJson,
      },
      update: {
        logoUrl: input.logoUrl,
        faviconUrl: input.faviconUrl,
        primaryColor: input.primaryColor,
        accentColor: input.accentColor,
        emailHeaderUrl: input.emailHeaderUrl,
        whiteLabel: input.whiteLabel,
        customThemeJson: input.customThemeJson,
      },
    });
  },
};
