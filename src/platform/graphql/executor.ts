import "server-only";

import { prisma } from "@/lib/db";
import type { GraphQLRequest } from "@/platform/graphql/schema";
import type { PlatformAuthContext } from "@/types/platform.types";
import { hasScope } from "@/platform/api/auth";

export async function executeGraphQL(
  auth: PlatformAuthContext,
  request: GraphQLRequest,
) {
  const query = request.query.trim();

  if (query.includes("organizations") && query.includes("{")) {
    if (!hasScope(auth, "read:organizations")) throw new Error("Missing scope: read:organizations");
    const orgs = auth.organizationId
      ? await prisma.organization.findMany({ where: { id: auth.organizationId, deletedAt: null } })
      : await prisma.organization.findMany({ where: { deletedAt: null }, take: 20 });
    return { data: { organizations: orgs.map((o) => ({ id: o.id, name: o.name, slug: o.slug })) } };
  }

  if (query.includes("meetings") && query.includes("{")) {
    if (!hasScope(auth, "read:meetings")) throw new Error("Missing scope: read:meetings");
    const orgId = (request.variables?.organizationId as string) ?? auth.organizationId;
    const meetings = await prisma.meeting.findMany({
      where: {
        deletedAt: null,
        ...(orgId ? { workspace: { organizationId: orgId } } : {}),
      },
      take: 50,
      select: { id: true, code: true, name: true, status: true },
    });
    return { data: { meetings } };
  }

  if (query.includes("mutation") && query.includes("ping")) {
    return { data: { ping: "pong" } };
  }

  throw new Error("Unsupported GraphQL operation");
}
