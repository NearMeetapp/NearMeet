-- Step 20: Global Cloud Infrastructure

CREATE TYPE "CloudRegion" AS ENUM ('US_EAST', 'US_WEST', 'EUROPE', 'ASIA', 'INDIA', 'AUSTRALIA');
CREATE TYPE "RegionRole" AS ENUM ('PRIMARY', 'SECONDARY', 'STANDBY');
CREATE TYPE "QueueJobStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'DEAD_LETTER', 'SCHEDULED');
CREATE TYPE "QueuePriority" AS ENUM ('LOW', 'NORMAL', 'HIGH', 'CRITICAL');
CREATE TYPE "WorkerStatus" AS ENUM ('IDLE', 'RUNNING', 'STOPPED', 'ERROR');
CREATE TYPE "StorageProvider" AS ENUM ('AWS_S3', 'CLOUDFLARE_R2', 'AZURE_BLOB', 'GCS', 'LOCAL');
CREATE TYPE "IncidentSeverity" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
CREATE TYPE "IncidentStatus" AS ENUM ('INVESTIGATING', 'IDENTIFIED', 'MONITORING', 'RESOLVED');
CREATE TYPE "ServiceHealthStatus" AS ENUM ('HEALTHY', 'DEGRADED', 'UNHEALTHY', 'UNKNOWN');
CREATE TYPE "DeploymentStrategy" AS ENUM ('ROLLING', 'BLUE_GREEN', 'CANARY');
CREATE TYPE "DeploymentStatus" AS ENUM ('PENDING', 'IN_PROGRESS', 'SUCCEEDED', 'FAILED', 'ROLLED_BACK');

CREATE TABLE "platform_regions" (
    "id" UUID NOT NULL,
    "code" "CloudRegion" NOT NULL,
    "name" TEXT NOT NULL,
    "endpoint" TEXT NOT NULL,
    "role" "RegionRole" NOT NULL DEFAULT 'SECONDARY',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "latencyMs" INTEGER NOT NULL DEFAULT 0,
    "priority" INTEGER NOT NULL DEFAULT 0,
    "metadataJson" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "platform_regions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "cache_metrics" (
    "id" UUID NOT NULL,
    "namespace" TEXT NOT NULL,
    "hits" INTEGER NOT NULL DEFAULT 0,
    "misses" INTEGER NOT NULL DEFAULT 0,
    "evictions" INTEGER NOT NULL DEFAULT 0,
    "keyCount" INTEGER NOT NULL DEFAULT 0,
    "bytesStored" INTEGER NOT NULL DEFAULT 0,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "cache_metrics_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "workers" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "queue" TEXT NOT NULL,
    "regionCode" "CloudRegion",
    "status" "WorkerStatus" NOT NULL DEFAULT 'IDLE',
    "concurrency" INTEGER NOT NULL DEFAULT 1,
    "lastHeartbeat" TIMESTAMP(3),
    "metadataJson" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "workers_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "queue_jobs" (
    "id" UUID NOT NULL,
    "queue" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "payloadJson" JSONB NOT NULL,
    "status" "QueueJobStatus" NOT NULL DEFAULT 'PENDING',
    "priority" "QueuePriority" NOT NULL DEFAULT 'NORMAL',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "maxAttempts" INTEGER NOT NULL DEFAULT 3,
    "scheduledAt" TIMESTAMP(3),
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "failedAt" TIMESTAMP(3),
    "errorMessage" TEXT,
    "regionCode" "CloudRegion",
    "workerId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "queue_jobs_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "worker_executions" (
    "id" UUID NOT NULL,
    "workerId" UUID NOT NULL,
    "jobId" UUID,
    "durationMs" INTEGER NOT NULL DEFAULT 0,
    "success" BOOLEAN NOT NULL DEFAULT true,
    "errorMessage" TEXT,
    "metadataJson" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "worker_executions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "storage_buckets" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "provider" "StorageProvider" NOT NULL DEFAULT 'LOCAL',
    "region" TEXT,
    "isPublic" BOOLEAN NOT NULL DEFAULT false,
    "encryption" BOOLEAN NOT NULL DEFAULT true,
    "versioning" BOOLEAN NOT NULL DEFAULT false,
    "lifecycleJson" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "storage_buckets_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "storage_objects" (
    "id" UUID NOT NULL,
    "bucketId" UUID NOT NULL,
    "key" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL DEFAULT 0,
    "contentType" TEXT,
    "etag" TEXT,
    "versionId" TEXT,
    "metadataJson" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "storage_objects_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "runtime_configurations" (
    "id" UUID NOT NULL,
    "key" TEXT NOT NULL,
    "valueJson" JSONB NOT NULL,
    "description" TEXT,
    "isSecret" BOOLEAN NOT NULL DEFAULT false,
    "updatedBy" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "runtime_configurations_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "maintenance_windows" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "endsAt" TIMESTAMP(3) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "maintenance_windows_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "incidents" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "severity" "IncidentSeverity" NOT NULL DEFAULT 'MEDIUM',
    "status" "IncidentStatus" NOT NULL DEFAULT 'INVESTIGATING',
    "affectedServices" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "incidents_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "incident_timeline" (
    "id" UUID NOT NULL,
    "incidentId" UUID NOT NULL,
    "message" TEXT NOT NULL,
    "status" "IncidentStatus",
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "incident_timeline_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "service_health" (
    "id" UUID NOT NULL,
    "service" TEXT NOT NULL,
    "status" "ServiceHealthStatus" NOT NULL DEFAULT 'UNKNOWN',
    "latencyMs" INTEGER,
    "message" TEXT,
    "regionCode" "CloudRegion",
    "checkedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "service_health_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "metric_snapshots" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "value" DOUBLE PRECISION NOT NULL,
    "unit" TEXT NOT NULL DEFAULT 'count',
    "tagsJson" JSONB,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "metric_snapshots_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "deployments" (
    "id" UUID NOT NULL,
    "version" TEXT NOT NULL,
    "environment" TEXT NOT NULL,
    "strategy" "DeploymentStrategy" NOT NULL DEFAULT 'ROLLING',
    "status" "DeploymentStatus" NOT NULL DEFAULT 'PENDING',
    "regionCode" "CloudRegion",
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "metadataJson" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "deployments_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "releases" (
    "id" UUID NOT NULL,
    "deploymentId" UUID NOT NULL,
    "version" TEXT NOT NULL,
    "changelog" TEXT,
    "gitCommit" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "releases_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "platform_regions_code_key" ON "platform_regions"("code");
CREATE INDEX "platform_regions_role_idx" ON "platform_regions"("role");
CREATE INDEX "cache_metrics_namespace_idx" ON "cache_metrics"("namespace");
CREATE INDEX "cache_metrics_recordedAt_idx" ON "cache_metrics"("recordedAt");
CREATE INDEX "workers_queue_idx" ON "workers"("queue");
CREATE INDEX "workers_status_idx" ON "workers"("status");
CREATE INDEX "queue_jobs_queue_idx" ON "queue_jobs"("queue");
CREATE INDEX "queue_jobs_status_idx" ON "queue_jobs"("status");
CREATE INDEX "queue_jobs_priority_idx" ON "queue_jobs"("priority");
CREATE INDEX "queue_jobs_scheduledAt_idx" ON "queue_jobs"("scheduledAt");
CREATE INDEX "worker_executions_workerId_idx" ON "worker_executions"("workerId");
CREATE INDEX "worker_executions_createdAt_idx" ON "worker_executions"("createdAt");
CREATE UNIQUE INDEX "storage_buckets_name_key" ON "storage_buckets"("name");
CREATE UNIQUE INDEX "storage_objects_bucketId_key_key" ON "storage_objects"("bucketId", "key");
CREATE INDEX "storage_objects_bucketId_idx" ON "storage_objects"("bucketId");
CREATE UNIQUE INDEX "runtime_configurations_key_key" ON "runtime_configurations"("key");
CREATE INDEX "maintenance_windows_startsAt_idx" ON "maintenance_windows"("startsAt");
CREATE INDEX "maintenance_windows_endsAt_idx" ON "maintenance_windows"("endsAt");
CREATE INDEX "incidents_status_idx" ON "incidents"("status");
CREATE INDEX "incidents_severity_idx" ON "incidents"("severity");
CREATE INDEX "incident_timeline_incidentId_idx" ON "incident_timeline"("incidentId");
CREATE INDEX "service_health_service_idx" ON "service_health"("service");
CREATE INDEX "service_health_checkedAt_idx" ON "service_health"("checkedAt");
CREATE INDEX "metric_snapshots_name_idx" ON "metric_snapshots"("name");
CREATE INDEX "metric_snapshots_recordedAt_idx" ON "metric_snapshots"("recordedAt");
CREATE INDEX "deployments_environment_idx" ON "deployments"("environment");
CREATE INDEX "deployments_status_idx" ON "deployments"("status");
CREATE INDEX "releases_deploymentId_idx" ON "releases"("deploymentId");

ALTER TABLE "queue_jobs" ADD CONSTRAINT "queue_jobs_workerId_fkey" FOREIGN KEY ("workerId") REFERENCES "workers"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "worker_executions" ADD CONSTRAINT "worker_executions_workerId_fkey" FOREIGN KEY ("workerId") REFERENCES "workers"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "storage_objects" ADD CONSTRAINT "storage_objects_bucketId_fkey" FOREIGN KEY ("bucketId") REFERENCES "storage_buckets"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "incident_timeline" ADD CONSTRAINT "incident_timeline_incidentId_fkey" FOREIGN KEY ("incidentId") REFERENCES "incidents"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "releases" ADD CONSTRAINT "releases_deploymentId_fkey" FOREIGN KEY ("deploymentId") REFERENCES "deployments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
