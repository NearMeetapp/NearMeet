import { describe, expect, it } from "vitest";

describe("enterprise module exports", () => {
  it("loads enterprise types module", async () => {
    const types = await import("@/types/enterprise.types");
    expect(types).toBeDefined();
  });

  it("loads rbac check module", async () => {
    const rbac = await import("@/lib/rbac/check");
    expect(rbac.PermissionDeniedError).toBeDefined();
    expect(rbac.getOrganizationMembership).toBeDefined();
  });

  it("loads enterprise hooks module", async () => {
    const hooks = await import("@/hooks/enterprise");
    expect(hooks.useOrganizations).toBeDefined();
    expect(hooks.usePermissions).toBeDefined();
    expect(hooks.useQuotas).toBeDefined();
  });
});
