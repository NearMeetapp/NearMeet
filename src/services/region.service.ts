import "server-only";

import { prisma } from "@/lib/db";
import { CLOUD_REGIONS, PRIMARY_REGION, getFailoverRegion, selectNearestRegion } from "@/infrastructure/cloud/regions";
import type { CloudRegionCode, RegionSummary } from "@/types/infrastructure.types";

export const regionService = {
  async ensureRegions() {
    for (const region of CLOUD_REGIONS) {
      await prisma.platformRegion.upsert({
        where: { code: region.code },
        update: {
          name: region.name,
          endpoint: region.endpoint,
          role: region.role,
          priority: region.priority,
          isActive: true,
        },
        create: {
          code: region.code,
          name: region.name,
          endpoint: region.endpoint,
          role: region.role,
          priority: region.priority,
        },
      });
    }
  },

  async list(): Promise<RegionSummary[]> {
    const regions = await prisma.platformRegion.findMany({ orderBy: { priority: "asc" } });
    return regions.map((r) => ({
      id: r.id,
      code: r.code as CloudRegionCode,
      name: r.name,
      endpoint: r.endpoint,
      role: r.role,
      isActive: r.isActive,
      latencyMs: r.latencyMs,
    }));
  },

  getPrimary(): CloudRegionCode {
    return PRIMARY_REGION;
  },

  selectNearest(clientRegion?: CloudRegionCode | null) {
    return selectNearestRegion(clientRegion);
  },

  getFailover(primary: CloudRegionCode) {
    return getFailoverRegion(primary);
  },
};
