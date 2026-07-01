"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  connectIntegrationAction,
  createPublicApiKeyAction,
  installPluginAction,
  revokePublicApiKeyAction,
} from "@/actions/platform.actions";
import { useActiveOrganization } from "@/hooks/enterprise";
import { apiFetch } from "@/lib/api/client";
import { queryKeys } from "@/lib/react-query/query-keys";
import type {
  IntegrationSummary,
  MarketplaceListingSummary,
  OAuthAppSummary,
  PublicApiKeySummary,
} from "@/types/platform.types";

function orgUrl(path: string, organizationId: string, extra = "") {
  return `${path}?organizationId=${organizationId}${extra}`;
}

export function useDeveloperPortal() {
  const { organizationId } = useActiveOrganization();
  return useQuery({
    queryKey: queryKeys.platform.overview(organizationId ?? ""),
    queryFn: () => apiFetch(orgUrl("/api/platform/overview", organizationId!)),
    enabled: !!organizationId,
  });
}

export function useOAuthApps() {
  const { organizationId } = useActiveOrganization();
  return useQuery({
    queryKey: queryKeys.platform.oauthApps(organizationId ?? ""),
    queryFn: () => apiFetch<OAuthAppSummary[]>(orgUrl("/api/platform/oauth-apps", organizationId!)),
    enabled: !!organizationId,
  });
}

export function useApiKeys() {
  const { organizationId } = useActiveOrganization();
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: queryKeys.platform.apiKeys(organizationId ?? ""),
    queryFn: () => apiFetch<PublicApiKeySummary[]>(orgUrl("/api/platform/api-keys", organizationId!)),
    enabled: !!organizationId,
  });
  const create = useMutation({
    mutationFn: (input: { name: string; scopes: string[] }) => {
      if (!organizationId) throw new Error("No organization");
      return createPublicApiKeyAction({ organizationId, ...input });
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: queryKeys.platform.apiKeys(organizationId!) }),
  });
  const revoke = useMutation({
    mutationFn: (keyId: string) => {
      if (!organizationId) throw new Error("No organization");
      return revokePublicApiKeyAction(organizationId, keyId);
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: queryKeys.platform.apiKeys(organizationId!) }),
  });
  return { ...query, create, revoke, organizationId };
}

export function useMarketplace() {
  return useQuery({
    queryKey: queryKeys.platform.marketplace(),
    queryFn: () => apiFetch<MarketplaceListingSummary[]>("/api/platform/marketplace"),
  });
}

export function usePlugins() {
  const { organizationId } = useActiveOrganization();
  const qc = useQueryClient();
  const marketplace = useMarketplace();
  const install = useMutation({
    mutationFn: (pluginId: string) => {
      if (!organizationId) throw new Error("No organization");
      return installPluginAction({ organizationId, pluginId });
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: queryKeys.platform.marketplace() }),
  });
  return { marketplace, install, organizationId };
}

export function useIntegrations() {
  const { organizationId } = useActiveOrganization();
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: queryKeys.platform.integrations(organizationId ?? ""),
    queryFn: () => apiFetch<IntegrationSummary[]>(orgUrl("/api/platform/integrations", organizationId!)),
    enabled: !!organizationId,
  });
  const connect = useMutation({
    mutationFn: (integrationId: string) => {
      if (!organizationId) throw new Error("No organization");
      return connectIntegrationAction({ organizationId, integrationId });
    },
    onSuccess: () =>
      void qc.invalidateQueries({ queryKey: queryKeys.platform.integrations(organizationId!) }),
  });
  return { ...query, connect, organizationId };
}

export function useDeveloperAnalytics() {
  const { organizationId } = useActiveOrganization();
  return useQuery({
    queryKey: queryKeys.platform.usage(organizationId ?? ""),
    queryFn: () => apiFetch(orgUrl("/api/platform/usage", organizationId!)),
    enabled: !!organizationId,
  });
}
