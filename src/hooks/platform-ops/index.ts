"use client";

import { useQuery } from "@tanstack/react-query";

import { apiFetch } from "@/lib/api/client";
import { queryKeys } from "@/lib/react-query/query-keys";
import type {
  IncidentSummary,
  MaintenanceSummary,
  MetricsSnapshot,
  PlatformHealthSummary,
  RegionSummary,
  RuntimeConfigEntry,
} from "@/types/infrastructure.types";

export function usePlatformHealth() {
  return useQuery({
    queryKey: queryKeys.platformOps.health(),
    queryFn: () => apiFetch<PlatformHealthSummary>("/api/platform/health"),
    staleTime: 30_000,
  });
}

export function useMetrics() {
  return useQuery({
    queryKey: queryKeys.platformOps.metrics(),
    queryFn: () => apiFetch<MetricsSnapshot & { cache?: unknown; queueDepth?: number }>("/api/platform/metrics"),
    staleTime: 30_000,
  });
}

export function useRegions() {
  return useQuery({
    queryKey: queryKeys.platformOps.regions(),
    queryFn: () => apiFetch<{ primary: string; regions: RegionSummary[] }>("/api/platform/regions"),
    staleTime: 120_000,
  });
}

export function useQueues() {
  return useQuery({
    queryKey: queryKeys.platformOps.queues(),
    queryFn: () => apiFetch("/api/platform/queues"),
    staleTime: 15_000,
  });
}

export function useWorkers() {
  return useQuery({
    queryKey: queryKeys.platformOps.workers(),
    queryFn: () => apiFetch("/api/platform/workers"),
    staleTime: 30_000,
  });
}

export function useRuntimeConfig() {
  return useQuery({
    queryKey: queryKeys.platformOps.runtime(),
    queryFn: () =>
      apiFetch<{ config: RuntimeConfigEntry[]; flags: { maintenanceMode: boolean; readOnlyMode: boolean } }>(
        "/api/platform/runtime",
      ),
    staleTime: 60_000,
  });
}

export function useIncidents() {
  return useQuery({
    queryKey: queryKeys.platformOps.incidents(),
    queryFn: () => apiFetch<IncidentSummary[]>("/api/platform/incidents"),
    staleTime: 30_000,
  });
}

export function useMaintenance() {
  return useQuery({
    queryKey: queryKeys.platformOps.maintenance(),
    queryFn: () =>
      apiFetch<{ scheduled: MaintenanceSummary[]; active: MaintenanceSummary | null }>("/api/platform/maintenance"),
    staleTime: 60_000,
  });
}

export function useCacheStats() {
  return useQuery({
    queryKey: queryKeys.platformOps.cache(),
    queryFn: () => apiFetch("/api/platform/cache"),
    staleTime: 30_000,
  });
}

export function useStorageStats() {
  return useQuery({
    queryKey: queryKeys.platformOps.storage(),
    queryFn: () => apiFetch("/api/platform/storage"),
    staleTime: 60_000,
  });
}
