import { describe, expect, it } from "vitest";

import {
  upgradeSubscriptionSchema,
  cancelSubscriptionSchema,
  inviteSeatSchema,
} from "@/lib/validations/saas.schema";

const orgId = "00000000-0000-4000-a000-000000000099";

describe("SaaS validation schemas", () => {
  it("validates upgrade subscription", () => {
    const parsed = upgradeSubscriptionSchema.parse({ organizationId: orgId, planSlug: "professional" });
    expect(parsed.planSlug).toBe("professional");
  });

  it("validates cancel subscription", () => {
    const parsed = cancelSubscriptionSchema.parse({ organizationId: orgId, immediate: true });
    expect(parsed.immediate).toBe(true);
  });

  it("validates seat invite", () => {
    const parsed = inviteSeatSchema.parse({ organizationId: orgId, email: "user@example.com" });
    expect(parsed.email).toBe("user@example.com");
  });
});
