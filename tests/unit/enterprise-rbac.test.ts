import { describe, expect, it } from "vitest";

import {
  ALL_PERMISSIONS,
  PERMISSIONS,
  roleHasPermission,
  ROLE_PERMISSIONS,
  isAdminRole,
} from "@/lib/rbac/permissions";

describe("RBAC permissions", () => {
  it("OWNER has all permissions", () => {
    expect(roleHasPermission("OWNER", PERMISSIONS.ORGANIZATION_MANAGE)).toBe(true);
    expect(roleHasPermission("OWNER", PERMISSIONS.BILLING_MANAGE)).toBe(true);
  });

  it("ADMIN lacks billing manage by default", () => {
    expect(roleHasPermission("ADMIN", PERMISSIONS.BILLING_MANAGE)).toBe(false);
    expect(roleHasPermission("ADMIN", PERMISSIONS.MEMBER_INVITE)).toBe(true);
  });

  it("GUEST has limited permissions", () => {
    expect(roleHasPermission("GUEST", PERMISSIONS.MEETING_CREATE)).toBe(true);
    expect(roleHasPermission("GUEST", PERMISSIONS.MEMBER_INVITE)).toBe(false);
  });

  it("defines all required permission codes", () => {
    const codes = ALL_PERMISSIONS.map((p) => p.code);
    expect(codes).toContain("meeting.create");
    expect(codes).toContain("organization.manage");
    expect(codes).toContain("ai.use");
    expect(codes).toContain("admin.access");
  });

  it("has roles for enterprise hierarchy", () => {
    expect(Object.keys(ROLE_PERMISSIONS)).toEqual(
      expect.arrayContaining(["OWNER", "ADMIN", "MANAGER", "MODERATOR", "MEMBER", "GUEST"]),
    );
  });

  it("identifies admin roles", () => {
    expect(isAdminRole("OWNER")).toBe(true);
    expect(isAdminRole("MANAGER")).toBe(true);
    expect(isAdminRole("MEMBER")).toBe(false);
  });
});

describe("tenant isolation patterns", () => {
  it("permission codes are namespaced strings", () => {
    for (const p of ALL_PERMISSIONS) {
      expect(p.code).toMatch(/^[a-z_]+\.[a-z_]+$/);
    }
  });
});
