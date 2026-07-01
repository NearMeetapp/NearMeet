"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  upgradeSubscriptionAction,
  cancelSubscriptionAction,
  inviteSeatAction,
  assignSeatAction,
} from "@/actions/saas.actions";
import { apiFetch } from "@/lib/api/client";
import { queryKeys } from "@/lib/react-query/query-keys";
import type {
  InvoiceSummary,
  SaasPlanSummary,
  SubscriptionSummary,
  UsageSummary,
} from "@/types/saas.types";
import type { PlatformMetrics, RevenueSummary } from "@/types/saas.types";

function orgUrl(path: string, organizationId: string, extra?: Record<string, string>) {
  const params = new URLSearchParams({ organizationId, ...extra });
  return `${path}?${params.toString()}`;
}

export function useSubscription(organizationId: string | null) {
  return useQuery({
    queryKey: queryKeys.saas.subscription(organizationId ?? ""),
    queryFn: () =>
      apiFetch<SubscriptionSummary>(orgUrl("/api/subscriptions", organizationId!)),
    enabled: !!organizationId,
  });
}

export function useSaasUsage(organizationId: string | null) {
  return useQuery({
    queryKey: queryKeys.saas.usage(organizationId ?? ""),
    queryFn: () => apiFetch<UsageSummary>(orgUrl("/api/usage", organizationId!)),
    enabled: !!organizationId,
  });
}

export function usePlans() {
  return useQuery({
    queryKey: queryKeys.saas.plans(),
    queryFn: () => apiFetch<SaasPlanSummary[]>("/api/plans"),
    staleTime: 300_000,
  });
}

export function useInvoices(organizationId: string | null) {
  return useQuery({
    queryKey: queryKeys.saas.invoices(organizationId ?? ""),
    queryFn: () =>
      apiFetch<InvoiceSummary[]>(orgUrl("/api/billing", organizationId!, { view: "invoices" })),
    enabled: !!organizationId,
  });
}

export function useUpgradeSubscription(organizationId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (planSlug: string) =>
      upgradeSubscriptionAction({ organizationId: organizationId!, planSlug }),
    onSuccess: () => {
      if (organizationId) {
        void qc.invalidateQueries({ queryKey: queryKeys.saas.subscription(organizationId) });
        void qc.invalidateQueries({ queryKey: queryKeys.saas.usage(organizationId) });
      }
    },
  });
}

export function useCancelSubscription(organizationId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (immediate?: boolean) =>
      cancelSubscriptionAction({ organizationId: organizationId!, immediate }),
    onSuccess: () => {
      if (organizationId) {
        void qc.invalidateQueries({ queryKey: queryKeys.saas.subscription(organizationId) });
      }
    },
  });
}

export function useInviteSeat(organizationId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (email: string) => inviteSeatAction({ organizationId: organizationId!, email }),
    onSuccess: () => {
      if (organizationId) {
        void qc.invalidateQueries({ queryKey: queryKeys.saas.seats(organizationId) });
      }
    },
  });
}

export function useAssignSeat(organizationId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => assignSeatAction({ organizationId: organizationId!, userId }),
    onSuccess: () => {
      if (organizationId) {
        void qc.invalidateQueries({ queryKey: queryKeys.saas.seats(organizationId) });
      }
    },
  });
}

export function usePlatformMetrics() {
  return useQuery({
    queryKey: queryKeys.platformAdmin.metrics(),
    queryFn: () => apiFetch<PlatformMetrics>("/api/platform-admin"),
    staleTime: 60_000,
  });
}

export function usePlatformRevenue() {
  return useQuery({
    queryKey: queryKeys.platformAdmin.revenue(),
    queryFn: () => apiFetch<RevenueSummary>("/api/platform-admin?view=revenue"),
    staleTime: 60_000,
  });
}

export function usePlatformHealth() {
  return useQuery({
    queryKey: queryKeys.platformAdmin.health(),
    queryFn: () => apiFetch("/api/platform-admin?view=health"),
    staleTime: 30_000,
  });
}

export function usePlatformOrganizations() {
  return useQuery({
    queryKey: queryKeys.platformAdmin.organizations(),
    queryFn: () => apiFetch("/api/platform-admin?view=organizations"),
    staleTime: 60_000,
  });
}

export function usePlatformSubscriptions() {
  return useQuery({
    queryKey: queryKeys.platformAdmin.subscriptions(),
    queryFn: () => apiFetch("/api/platform-admin?view=subscriptions"),
    staleTime: 60_000,
  });
}
