import { NextResponse } from "next/server";

import { handleEnterpriseError, requireApiUser } from "@/lib/enterprise/api-helpers";
import { marketplaceService } from "@/services/integration.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;
  try {
    const category = new URL(request.url).searchParams.get("category") ?? undefined;
    const data = await marketplaceService.listListings(category ?? undefined);
    return NextResponse.json({ data });
  } catch (e) {
    return handleEnterpriseError(e);
  }
}
