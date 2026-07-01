import { z } from "zod";

export const createOAuthAppSchema = z.object({
  organizationId: z.string().uuid(),
  name: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
  redirectUris: z.array(z.string().url()).min(1),
  scopes: z.array(z.string()).min(1),
});

export const createPublicApiKeySchema = z.object({
  organizationId: z.string().uuid(),
  name: z.string().min(1).max(200),
  scopes: z.array(z.string()).min(1),
  keyType: z.enum(["PERSONAL", "ORGANIZATION"]).optional(),
  expiresAt: z.string().datetime().optional(),
});

export const createDeveloperAppSchema = z.object({
  organizationId: z.string().uuid(),
  name: z.string().min(1).max(200),
  slug: z.string().min(1).max(100).optional(),
  description: z.string().max(1000).optional(),
});

export const installPluginSchema = z.object({
  organizationId: z.string().uuid(),
  pluginId: z.string().uuid(),
});

export const connectIntegrationSchema = z.object({
  organizationId: z.string().uuid(),
  integrationId: z.string().uuid(),
  settings: z.record(z.unknown()).optional(),
});
