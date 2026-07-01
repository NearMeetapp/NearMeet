-- Step 18: Platform / Developer Ecosystem

CREATE TYPE "OAuthAppStatus" AS ENUM ('ACTIVE', 'SUSPENDED', 'REVOKED');
CREATE TYPE "DeveloperAppStatus" AS ENUM ('ACTIVE', 'SUSPENDED');
CREATE TYPE "PluginStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'DEPRECATED', 'ARCHIVED');
CREATE TYPE "PluginInstallStatus" AS ENUM ('INSTALLED', 'ENABLED', 'DISABLED', 'REMOVED');
CREATE TYPE "IntegrationConnectionStatus" AS ENUM ('CONNECTED', 'DISCONNECTED', 'ERROR', 'SYNCING');
CREATE TYPE "ApiRequestStatus" AS ENUM ('SUCCESS', 'ERROR', 'RATE_LIMITED');
CREATE TYPE "PlatformEventStatus" AS ENUM ('PENDING', 'PROCESSED', 'FAILED');
CREATE TYPE "PublicApiKeyType" AS ENUM ('PERSONAL', 'ORGANIZATION');

CREATE TABLE "oauth_scopes" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "oauth_scopes_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "oauth_applications" (
    "id" UUID NOT NULL,
    "organizationId" UUID,
    "ownerId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "clientId" TEXT NOT NULL,
    "clientSecret" TEXT NOT NULL,
    "redirectUris" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "scopes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "status" "OAuthAppStatus" NOT NULL DEFAULT 'ACTIVE',
    "logoUrl" TEXT,
    "websiteUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "oauth_applications_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "oauth_tokens" (
    "id" UUID NOT NULL,
    "applicationId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "organizationId" UUID,
    "accessToken" TEXT NOT NULL,
    "scopes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "oauth_tokens_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "oauth_refresh_tokens" (
    "id" UUID NOT NULL,
    "applicationId" UUID NOT NULL,
    "token" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "oauth_refresh_tokens_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "developer_organizations" (
    "id" UUID NOT NULL,
    "organizationId" UUID NOT NULL,
    "displayName" TEXT NOT NULL,
    "websiteUrl" TEXT,
    "supportEmail" TEXT,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "developer_organizations_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "developer_applications" (
    "id" UUID NOT NULL,
    "organizationId" UUID,
    "ownerId" UUID NOT NULL,
    "oauthAppId" UUID,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "status" "DeveloperAppStatus" NOT NULL DEFAULT 'ACTIVE',
    "configJson" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "developer_applications_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "public_api_keys" (
    "id" UUID NOT NULL,
    "apiKeyId" UUID,
    "applicationId" UUID,
    "organizationId" UUID,
    "userId" UUID,
    "name" TEXT NOT NULL,
    "keyType" "PublicApiKeyType" NOT NULL DEFAULT 'ORGANIZATION',
    "keyHash" TEXT NOT NULL,
    "prefix" TEXT NOT NULL,
    "scopes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "expiresAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),
    "lastUsedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "public_api_keys_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "webhook_deliveries" (
    "id" UUID NOT NULL,
    "organizationId" UUID NOT NULL,
    "organizationWebhookId" UUID NOT NULL,
    "eventType" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "status" "WebhookEventStatus" NOT NULL DEFAULT 'PENDING',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "responseCode" INTEGER,
    "responseBody" TEXT,
    "deliveredAt" TIMESTAMP(3),
    "nextRetryAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "webhook_deliveries_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "plugins" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "author" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "status" "PluginStatus" NOT NULL DEFAULT 'DRAFT',
    "manifestJson" JSONB NOT NULL,
    "permissions" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "plugins_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "plugin_versions" (
    "id" UUID NOT NULL,
    "pluginId" UUID NOT NULL,
    "version" TEXT NOT NULL,
    "changelog" TEXT,
    "bundleUrl" TEXT,
    "isLatest" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "plugin_versions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "plugin_installations" (
    "id" UUID NOT NULL,
    "pluginId" UUID NOT NULL,
    "organizationId" UUID NOT NULL,
    "installedById" UUID NOT NULL,
    "status" "PluginInstallStatus" NOT NULL DEFAULT 'INSTALLED',
    "settingsJson" JSONB,
    "installedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "plugin_installations_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "marketplace_categories" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "marketplace_categories_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "marketplace_listings" (
    "id" UUID NOT NULL,
    "pluginId" UUID NOT NULL,
    "categoryId" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "installCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "marketplace_listings_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "marketplace_reviews" (
    "id" UUID NOT NULL,
    "listingId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "rating" INTEGER NOT NULL,
    "body" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "marketplace_reviews_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "integrations" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "description" TEXT,
    "oauthScopes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "configSchema" JSONB,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "integrations_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "integration_connections" (
    "id" UUID NOT NULL,
    "integrationId" UUID NOT NULL,
    "organizationId" UUID NOT NULL,
    "status" "IntegrationConnectionStatus" NOT NULL DEFAULT 'DISCONNECTED',
    "accessToken" TEXT,
    "refreshToken" TEXT,
    "settingsJson" JSONB,
    "lastSyncAt" TIMESTAMP(3),
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "integration_connections_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "developer_usage" (
    "id" UUID NOT NULL,
    "organizationId" UUID,
    "userId" UUID,
    "applicationId" UUID,
    "date" DATE NOT NULL,
    "requestCount" INTEGER NOT NULL DEFAULT 0,
    "errorCount" INTEGER NOT NULL DEFAULT 0,
    "tokensUsed" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "developer_usage_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "api_requests" (
    "id" UUID NOT NULL,
    "organizationId" UUID,
    "userId" UUID,
    "method" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "status" "ApiRequestStatus" NOT NULL,
    "statusCode" INTEGER NOT NULL,
    "durationMs" INTEGER,
    "apiKeyPrefix" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "api_requests_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "api_rate_limits" (
    "id" UUID NOT NULL,
    "organizationId" UUID,
    "keyPrefix" TEXT NOT NULL,
    "limitPerMinute" INTEGER NOT NULL DEFAULT 60,
    "windowStart" TIMESTAMP(3) NOT NULL,
    "requestCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "api_rate_limits_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "api_analytics" (
    "id" UUID NOT NULL,
    "organizationId" UUID NOT NULL,
    "date" DATE NOT NULL,
    "totalRequests" INTEGER NOT NULL DEFAULT 0,
    "successCount" INTEGER NOT NULL DEFAULT 0,
    "errorCount" INTEGER NOT NULL DEFAULT 0,
    "rateLimited" INTEGER NOT NULL DEFAULT 0,
    "avgDurationMs" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "api_analytics_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "event_logs" (
    "id" UUID NOT NULL,
    "organizationId" UUID,
    "eventType" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "status" "PlatformEventStatus" NOT NULL DEFAULT 'PENDING',
    "processedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "event_logs_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "platform_settings" (
    "id" UUID NOT NULL,
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "platform_settings_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "oauth_scopes_code_key" ON "oauth_scopes"("code");
CREATE UNIQUE INDEX "oauth_applications_clientId_key" ON "oauth_applications"("clientId");
CREATE UNIQUE INDEX "oauth_tokens_accessToken_key" ON "oauth_tokens"("accessToken");
CREATE UNIQUE INDEX "oauth_refresh_tokens_token_key" ON "oauth_refresh_tokens"("token");
CREATE UNIQUE INDEX "developer_organizations_organizationId_key" ON "developer_organizations"("organizationId");
CREATE UNIQUE INDEX "developer_applications_oauthAppId_key" ON "developer_applications"("oauthAppId");
CREATE UNIQUE INDEX "developer_applications_organizationId_slug_key" ON "developer_applications"("organizationId", "slug");
CREATE UNIQUE INDEX "public_api_keys_apiKeyId_key" ON "public_api_keys"("apiKeyId");
CREATE UNIQUE INDEX "public_api_keys_keyHash_key" ON "public_api_keys"("keyHash");
CREATE UNIQUE INDEX "plugins_slug_key" ON "plugins"("slug");
CREATE UNIQUE INDEX "plugin_versions_pluginId_version_key" ON "plugin_versions"("pluginId", "version");
CREATE UNIQUE INDEX "plugin_installations_pluginId_organizationId_key" ON "plugin_installations"("pluginId", "organizationId");
CREATE UNIQUE INDEX "marketplace_categories_slug_key" ON "marketplace_categories"("slug");
CREATE UNIQUE INDEX "marketplace_reviews_listingId_userId_key" ON "marketplace_reviews"("listingId", "userId");
CREATE UNIQUE INDEX "integrations_slug_key" ON "integrations"("slug");
CREATE UNIQUE INDEX "integration_connections_integrationId_organizationId_key" ON "integration_connections"("integrationId", "organizationId");
CREATE UNIQUE INDEX "api_rate_limits_keyPrefix_windowStart_key" ON "api_rate_limits"("keyPrefix", "windowStart");
CREATE UNIQUE INDEX "api_analytics_organizationId_date_key" ON "api_analytics"("organizationId", "date");
CREATE UNIQUE INDEX "platform_settings_key_key" ON "platform_settings"("key");

ALTER TABLE "oauth_applications" ADD CONSTRAINT "oauth_applications_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "oauth_applications" ADD CONSTRAINT "oauth_applications_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "oauth_tokens" ADD CONSTRAINT "oauth_tokens_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "oauth_applications"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "oauth_tokens" ADD CONSTRAINT "oauth_tokens_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "oauth_refresh_tokens" ADD CONSTRAINT "oauth_refresh_tokens_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "oauth_applications"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "developer_organizations" ADD CONSTRAINT "developer_organizations_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "developer_applications" ADD CONSTRAINT "developer_applications_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "developer_applications" ADD CONSTRAINT "developer_applications_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "developer_applications" ADD CONSTRAINT "developer_applications_oauthAppId_fkey" FOREIGN KEY ("oauthAppId") REFERENCES "oauth_applications"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "public_api_keys" ADD CONSTRAINT "public_api_keys_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "developer_applications"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "public_api_keys" ADD CONSTRAINT "public_api_keys_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "webhook_deliveries" ADD CONSTRAINT "webhook_deliveries_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "webhook_deliveries" ADD CONSTRAINT "webhook_deliveries_organizationWebhookId_fkey" FOREIGN KEY ("organizationWebhookId") REFERENCES "organization_webhooks"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "plugin_versions" ADD CONSTRAINT "plugin_versions_pluginId_fkey" FOREIGN KEY ("pluginId") REFERENCES "plugins"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "plugin_installations" ADD CONSTRAINT "plugin_installations_pluginId_fkey" FOREIGN KEY ("pluginId") REFERENCES "plugins"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "plugin_installations" ADD CONSTRAINT "plugin_installations_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "plugin_installations" ADD CONSTRAINT "plugin_installations_installedById_fkey" FOREIGN KEY ("installedById") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "marketplace_listings" ADD CONSTRAINT "marketplace_listings_pluginId_fkey" FOREIGN KEY ("pluginId") REFERENCES "plugins"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "marketplace_listings" ADD CONSTRAINT "marketplace_listings_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "marketplace_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "marketplace_reviews" ADD CONSTRAINT "marketplace_reviews_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES "marketplace_listings"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "marketplace_reviews" ADD CONSTRAINT "marketplace_reviews_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "integration_connections" ADD CONSTRAINT "integration_connections_integrationId_fkey" FOREIGN KEY ("integrationId") REFERENCES "integrations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "integration_connections" ADD CONSTRAINT "integration_connections_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "developer_usage" ADD CONSTRAINT "developer_usage_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "developer_usage" ADD CONSTRAINT "developer_usage_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "developer_usage" ADD CONSTRAINT "developer_usage_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "developer_applications"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "api_requests" ADD CONSTRAINT "api_requests_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "api_requests" ADD CONSTRAINT "api_requests_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "api_rate_limits" ADD CONSTRAINT "api_rate_limits_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "api_analytics" ADD CONSTRAINT "api_analytics_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "event_logs" ADD CONSTRAINT "event_logs_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
