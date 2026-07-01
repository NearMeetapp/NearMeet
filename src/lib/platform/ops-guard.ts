import { NextResponse } from "next/server";

import { handleEnterpriseError, requireApiUser } from "@/lib/enterprise/api-helpers";
import { platformAdminService } from "@/services/platform-admin.service";

export const dynamic = "force-dynamic";

async function requirePlatformOps(userId: string) {
  await platformAdminService.assertPlatformAdmin(userId);
}

export async function withPlatformOps<T>(handler: (userId: string) => Promise<T>) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;
  try {
    await requirePlatformOps(auth.userId);
    const data = await handler(auth.userId);
    return NextResponse.json({ data });
  } catch (e) {
    return handleEnterpriseError(e);
  }
}
