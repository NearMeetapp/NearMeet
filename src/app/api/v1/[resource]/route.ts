import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { requirePlatformAuth, withPlatformLogging } from "@/platform/api/middleware";
import { apiService } from "@/services/api.service";

export const dynamic = "force-dynamic";

async function v1Handler(
  request: Request,
  scope: string,
  handler: (organizationId?: string) => Promise<unknown>,
) {
  const authResult = await requirePlatformAuth(request, scope);
  if ("error" in authResult) return authResult.error;

  const limited = !(await apiService.checkRateLimit(
    authResult.auth.keyPrefix ?? "anonymous",
    authResult.auth.organizationId,
  ));
  if (limited) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  return withPlatformLogging(request, authResult.auth, async () => {
    const data = await handler(authResult.auth.organizationId);
    return NextResponse.json({ data, meta: { version: "v1" } });
  });
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const resource = url.pathname.split("/").pop();

  switch (resource) {
    case "organizations":
      return v1Handler(request, "read:organizations", async (orgId) => {
        if (orgId) {
          const org = await prisma.organization.findFirst({ where: { id: orgId, deletedAt: null } });
          return org ? [{ id: org.id, name: org.name, slug: org.slug }] : [];
        }
        return prisma.organization.findMany({
          where: { deletedAt: null },
          take: 50,
          select: { id: true, name: true, slug: true },
        });
      });
    case "meetings":
      return v1Handler(request, "read:meetings", async (orgId) => {
        const orgFilter = url.searchParams.get("organizationId") ?? orgId;
        return prisma.meeting.findMany({
          where: {
            deletedAt: null,
            ...(orgFilter ? { workspace: { organizationId: orgFilter } } : {}),
          },
          take: 50,
          select: { id: true, code: true, name: true, status: true, type: true, scheduledAt: true },
          orderBy: { createdAt: "desc" },
        });
      });
    case "workspaces":
      return v1Handler(request, "read:organizations", async (orgId) => {
        const oid = url.searchParams.get("organizationId") ?? orgId;
        if (!oid) return [];
        return prisma.workspace.findMany({
          where: { organizationId: oid, deletedAt: null },
          select: { id: true, name: true, slug: true, description: true },
        });
      });
    case "projects":
      return v1Handler(request, "read:organizations", async (orgId) => {
        const oid = url.searchParams.get("organizationId") ?? orgId;
        if (!oid) return [];
        return prisma.project.findMany({
          where: { organizationId: oid, deletedAt: null },
          select: { id: true, name: true, slug: true, description: true },
        });
      });
    case "analytics":
      return v1Handler(request, "read:analytics", async (orgId) => {
        const oid = url.searchParams.get("organizationId") ?? orgId;
        if (!oid) return null;
        return apiService.getAnalytics(oid, 30);
      });
    default:
      return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
