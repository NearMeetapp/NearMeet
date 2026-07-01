"use server";

import { revalidatePath } from "next/cache";

import { getServerSession } from "@/lib/auth/get-session";
import {
  connectIntegrationSchema,
  createDeveloperAppSchema,
  createOAuthAppSchema,
  createPublicApiKeySchema,
  installPluginSchema,
} from "@/lib/validations/platform.schema";
import { developerService } from "@/services/developer.service";
import { oauthService, publicApiKeyService } from "@/services/oauth.service";
import { integrationService } from "@/services/integration.service";
import { pluginService } from "@/services/plugin.service";
import { platformService } from "@/services/platform.service";

async function requireUserId() {
  const session = await getServerSession();
  if (!session) throw new Error("Unauthorized");
  return session.userId;
}

export async function getDeveloperOverviewAction(organizationId: string) {
  const userId = await requireUserId();
  await developerService.getProfile(userId, organizationId);
  const overview = await platformService.getOverview(organizationId);
  return { success: true, overview };
}

export async function createOAuthAppAction(raw: unknown) {
  const userId = await requireUserId();
  const input = createOAuthAppSchema.parse(raw);
  const result = await oauthService.createApp(userId, input.organizationId, input);
  revalidatePath("/dashboard/developer/oauth");
  return { success: true, app: result.app, clientSecret: result.clientSecret };
}

export async function createPublicApiKeyAction(raw: unknown) {
  const userId = await requireUserId();
  const input = createPublicApiKeySchema.parse(raw);
  const result = await publicApiKeyService.create(userId, input.organizationId, {
    name: input.name,
    scopes: input.scopes,
    keyType: input.keyType,
    expiresAt: input.expiresAt ? new Date(input.expiresAt) : undefined,
  });
  revalidatePath("/dashboard/developer/api-keys");
  return { success: true, rawKey: result.rawKey, key: result.key };
}

export async function revokePublicApiKeyAction(organizationId: string, keyId: string) {
  const userId = await requireUserId();
  await publicApiKeyService.revoke(userId, organizationId, keyId);
  revalidatePath("/dashboard/developer/api-keys");
  return { success: true };
}

export async function createDeveloperAppAction(raw: unknown) {
  const userId = await requireUserId();
  const input = createDeveloperAppSchema.parse(raw);
  const app = await developerService.createApplication(userId, input.organizationId, input);
  revalidatePath("/dashboard/developer/applications");
  return { success: true, app };
}

export async function installPluginAction(raw: unknown) {
  const userId = await requireUserId();
  const input = installPluginSchema.parse(raw);
  const install = await pluginService.install(userId, input.organizationId, input.pluginId);
  revalidatePath("/dashboard/developer/marketplace");
  return { success: true, install };
}

export async function connectIntegrationAction(raw: unknown) {
  const userId = await requireUserId();
  void userId;
  const input = connectIntegrationSchema.parse(raw);
  const conn = await integrationService.connect(input.organizationId, input.integrationId, input.settings);
  revalidatePath("/dashboard/developer/integrations");
  return { success: true, connection: conn };
}
