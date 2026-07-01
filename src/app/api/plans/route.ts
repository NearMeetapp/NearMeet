import { NextResponse } from "next/server";

import { listPlansAction } from "@/actions/saas.actions";
import { handleEnterpriseError, requireApiUser } from "@/lib/enterprise/api-helpers";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireApiUser();
  if ("error" in auth) return auth.error;
  try {
    const result = await listPlansAction();
    return NextResponse.json({ data: result.plans });
  } catch (e) {
    return handleEnterpriseError(e);
  }
}
