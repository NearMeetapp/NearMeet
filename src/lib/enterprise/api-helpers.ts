import "server-only";

import { NextResponse } from "next/server";

import { getApiSession, unauthorizedResponse } from "@/lib/api/auth-route";
import { getActiveOrganizationId } from "@/lib/enterprise/context";
import { PermissionDeniedError } from "@/lib/rbac/check";

export async function requireApiUser() {
  const session = await getApiSession();
  if (!session) return { error: unauthorizedResponse() } as const;
  return { session, userId: session.sub } as const;
}

export async function resolveOrganizationId(request: Request, explicitId?: string | null) {
  const fromQuery = explicitId ?? new URL(request.url).searchParams.get("organizationId");
  const fromHeader = request.headers.get("x-organization-id");
  const fromCookie = await getActiveOrganizationId();
  return fromQuery ?? fromHeader ?? fromCookie;
}

export function forbiddenResponse(message = "Forbidden") {
  return NextResponse.json({ error: message }, { status: 403 });
}

export function handleEnterpriseError(error: unknown) {
  if (error instanceof PermissionDeniedError) {
    return forbiddenResponse(error.message);
  }
  if (error instanceof Error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json({ error: "Internal error" }, { status: 500 });
}
