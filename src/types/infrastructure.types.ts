export type CloudRegionCode =
  | "US_EAST"
  | "US_WEST"
  | "EUROPE"
  | "ASIA"
  | "INDIA"
  | "AUSTRALIA";

export type CacheNamespace =
  | "meeting"
  | "organization"
  | "user"
  | "session"
  | "ai"
  | "api"
  | "webhook"
  | "oauth"
  | "marketplace"
  | "search";

export type QueuePriority = "LOW" | "NORMAL" | "HIGH" | "CRITICAL";

export type QueueJobPayload = {
  name: string;
  data: Record<string, unknown>;
  priority?: QueuePriority;
  delayMs?: number;
  maxAttempts?: number;
};

export type QueueName =
  | "email"
  | "ai"
  | "recording"
  | "webhook"
  | "calendar"
  | "notification"
  | "search"
  | "analytics"
  | "cleanup"
  | "retry"
  | "dead-letter";

export type StorageProviderType = "AWS_S3" | "CLOUDFLARE_R2" | "AZURE_BLOB" | "GCS" | "LOCAL";

export interface RegionSummary {
  id: string;
  code: CloudRegionCode;
  name: string;
  endpoint: string;
  role: string;
  isActive: boolean;
  latencyMs: number;
}

export interface QueueJobSummary {
  id: string;
  queue: string;
  name: string;
  status: string;
  priority: string;
  attempts: number;
  createdAt: string;
}

export interface WorkerSummary {
  id: string;
  name: string;
  queue: string;
  status: string;
  lastHeartbeat?: string | null;
}

export interface PlatformHealthSummary {
  status: "healthy" | "degraded" | "unhealthy";
  services: Array<{ service: string; status: string; latencyMs?: number | null }>;
  region: CloudRegionCode;
  uptimeSec: number;
}

export interface MetricsSnapshot {
  requests: number;
  errors: number;
  cpuPercent: number;
  memoryMb: number;
  redisConnected: boolean;
  queueDepth: number;
  activeMeetings: number;
  latencyP99Ms: number;
}

export interface RuntimeConfigEntry {
  key: string;
  value: unknown;
  description?: string | null;
}

export interface IncidentSummary {
  id: string;
  title: string;
  severity: string;
  status: string;
  startedAt: string;
  resolvedAt?: string | null;
}

export interface MaintenanceSummary {
  id: string;
  title: string;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
}

export interface SearchQuery {
  q: string;
  types?: string[];
  organizationId?: string;
  page?: number;
  pageSize?: number;
}

export interface SearchHit {
  id: string;
  type: string;
  title: string;
  snippet: string;
  score: number;
  metadata?: Record<string, unknown>;
}

export interface SearchResultPage {
  hits: SearchHit[];
  total: number;
  page: number;
  pageSize: number;
}
