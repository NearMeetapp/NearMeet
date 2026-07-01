import type { CloudRegionCode } from "@/types/infrastructure.types";

export const CLOUD_REGIONS: Array<{
  code: CloudRegionCode;
  name: string;
  endpoint: string;
  role: "PRIMARY" | "SECONDARY" | "STANDBY";
  priority: number;
}> = [
  { code: "US_EAST", name: "US East (Virginia)", endpoint: "https://us-east.nearmeet.cloud", role: "PRIMARY", priority: 1 },
  { code: "US_WEST", name: "US West (Oregon)", endpoint: "https://us-west.nearmeet.cloud", role: "SECONDARY", priority: 2 },
  { code: "EUROPE", name: "Europe (Frankfurt)", endpoint: "https://eu.nearmeet.cloud", role: "SECONDARY", priority: 3 },
  { code: "ASIA", name: "Asia (Singapore)", endpoint: "https://asia.nearmeet.cloud", role: "SECONDARY", priority: 4 },
  { code: "INDIA", name: "India (Mumbai)", endpoint: "https://in.nearmeet.cloud", role: "SECONDARY", priority: 5 },
  { code: "AUSTRALIA", name: "Australia (Sydney)", endpoint: "https://au.nearmeet.cloud", role: "STANDBY", priority: 6 },
];

export const PRIMARY_REGION: CloudRegionCode = "US_EAST";

export function getRegionFromHeaders(headers: Headers): CloudRegionCode | null {
  const affinity = headers.get("x-region-affinity") ?? headers.get("cf-ipcountry");
  if (!affinity) return null;
  const map: Record<string, CloudRegionCode> = {
    US: "US_EAST",
    CA: "US_WEST",
    GB: "EUROPE",
    DE: "EUROPE",
    FR: "EUROPE",
    SG: "ASIA",
    JP: "ASIA",
    IN: "INDIA",
    AU: "AUSTRALIA",
  };
  return map[affinity.toUpperCase()] ?? null;
}

export function selectNearestRegion(clientRegion?: CloudRegionCode | null): CloudRegionCode {
  if (clientRegion) {
    const active = CLOUD_REGIONS.find((r) => r.code === clientRegion && r.role !== "STANDBY");
    if (active) return active.code;
  }
  return PRIMARY_REGION;
}

export function getFailoverRegion(primary: CloudRegionCode): CloudRegionCode {
  const secondary = CLOUD_REGIONS.find((r) => r.code !== primary && r.role === "SECONDARY");
  return secondary?.code ?? PRIMARY_REGION;
}
