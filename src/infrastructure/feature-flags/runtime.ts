import { getRuntimeFlag } from "@/infrastructure/runtime/config";

export async function isRuntimeFeatureEnabled(key: string): Promise<boolean> {
  return getRuntimeFlag(key, false);
}
