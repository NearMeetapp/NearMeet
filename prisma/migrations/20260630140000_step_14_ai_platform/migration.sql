-- Step 14: Enterprise AI Platform

-- CreateEnum
CREATE TYPE "AIJobType" AS ENUM ('SUMMARY', 'TRANSCRIPT', 'INSIGHTS', 'ACTION_ITEMS', 'SEARCH_INDEX', 'TRANSLATION', 'AGENDA', 'FOLLOW_UP');
CREATE TYPE "AIJobStatus" AS ENUM ('PENDING', 'QUEUED', 'PROCESSING', 'COMPLETED', 'FAILED', 'RETRYING');
CREATE TYPE "ActionItemPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
CREATE TYPE "ActionItemStatus" AS ENUM ('OPEN', 'IN_PROGRESS', 'DONE', 'CANCELLED');
CREATE TYPE "SummaryFormat" AS ENUM ('EXECUTIVE', 'DETAILED', 'TECHNICAL', 'BULLET');
CREATE TYPE "TranslationJobStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED');

-- AlterEnum
ALTER TYPE "AIUsageType" ADD VALUE IF NOT EXISTS 'INSIGHTS';
ALTER TYPE "AIUsageType" ADD VALUE IF NOT EXISTS 'AGENDA';
ALTER TYPE "AIUsageType" ADD VALUE IF NOT EXISTS 'SEARCH';
ALTER TYPE "AIUsageType" ADD VALUE IF NOT EXISTS 'FOLLOW_UP';

-- CreateTable
CREATE TABLE "transcript_segments" (
    "id" UUID NOT NULL,
    "meetingId" UUID NOT NULL,
    "speakerLabel" TEXT NOT NULL,
    "speakerId" TEXT,
    "content" TEXT NOT NULL,
    "startMs" INTEGER NOT NULL,
    "endMs" INTEGER NOT NULL,
    "language" TEXT NOT NULL DEFAULT 'en',
    "confidence" DOUBLE PRECISION,
    "version" INTEGER NOT NULL DEFAULT 1,
    "isCorrected" BOOLEAN NOT NULL DEFAULT false,
    "chunkIndex" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    CONSTRAINT "transcript_segments_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ai_summary_versions" (
    "id" UUID NOT NULL,
    "meetingId" UUID NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "format" "SummaryFormat" NOT NULL DEFAULT 'EXECUTIVE',
    "executiveSummary" TEXT,
    "detailedSummary" TEXT,
    "technicalSummary" TEXT,
    "bulletSummary" TEXT,
    "timeline" JSONB,
    "keyDecisions" JSONB,
    "highlights" JSONB,
    "risks" JSONB,
    "provider" TEXT NOT NULL DEFAULT 'openai',
    "modelName" TEXT,
    "promptTokens" INTEGER NOT NULL DEFAULT 0,
    "completionTokens" INTEGER NOT NULL DEFAULT 0,
    "totalTokens" INTEGER NOT NULL DEFAULT 0,
    "costUsd" DOUBLE PRECISION,
    "processingStatus" "AIProcessingStatus" NOT NULL DEFAULT 'PENDING',
    "rawOutput" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    CONSTRAINT "ai_summary_versions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "action_items" (
    "id" UUID NOT NULL,
    "meetingId" UUID NOT NULL,
    "summaryVersionId" UUID,
    "ownerUserId" UUID,
    "owner" TEXT,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "priority" "ActionItemPriority" NOT NULL DEFAULT 'MEDIUM',
    "deadline" TIMESTAMP(3),
    "status" "ActionItemStatus" NOT NULL DEFAULT 'OPEN',
    "confidence" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    CONSTRAINT "action_items_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "meeting_insights" (
    "id" UUID NOT NULL,
    "meetingId" UUID NOT NULL,
    "speakingTime" JSONB,
    "participation" JSONB,
    "topics" JSONB,
    "keywords" JSONB,
    "importantMoments" JSONB,
    "meetingHealth" JSONB,
    "engagementScore" DOUBLE PRECISION,
    "provider" TEXT NOT NULL DEFAULT 'openai',
    "modelName" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    CONSTRAINT "meeting_insights_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "speaker_insights" (
    "id" UUID NOT NULL,
    "meetingId" UUID NOT NULL,
    "speakerLabel" TEXT NOT NULL,
    "speakerId" TEXT,
    "speakingTimeSecs" INTEGER NOT NULL DEFAULT 0,
    "wordCount" INTEGER NOT NULL DEFAULT 0,
    "participationPct" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    CONSTRAINT "speaker_insights_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ai_jobs" (
    "id" UUID NOT NULL,
    "meetingId" UUID NOT NULL,
    "userId" UUID,
    "jobType" "AIJobType" NOT NULL,
    "status" "AIJobStatus" NOT NULL DEFAULT 'PENDING',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "maxAttempts" INTEGER NOT NULL DEFAULT 3,
    "payload" JSONB,
    "result" JSONB,
    "error" TEXT,
    "scheduledAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ai_jobs_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ai_usage_logs" (
    "id" UUID NOT NULL,
    "meetingId" UUID,
    "userId" UUID,
    "provider" TEXT NOT NULL DEFAULT 'openai',
    "modelName" TEXT,
    "operation" "AIUsageType" NOT NULL,
    "promptTokens" INTEGER NOT NULL DEFAULT 0,
    "completionTokens" INTEGER NOT NULL DEFAULT 0,
    "totalTokens" INTEGER NOT NULL DEFAULT 0,
    "costUsd" DOUBLE PRECISION,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ai_usage_logs_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "prompt_templates" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "category" "AIUsageType" NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "prompt_templates_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "prompt_versions" (
    "id" UUID NOT NULL,
    "templateId" UUID NOT NULL,
    "version" INTEGER NOT NULL,
    "content" TEXT NOT NULL,
    "variables" JSONB,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "prompt_versions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "translation_jobs" (
    "id" UUID NOT NULL,
    "meetingId" UUID NOT NULL,
    "sourceLanguage" TEXT NOT NULL DEFAULT 'en',
    "targetLanguage" TEXT NOT NULL,
    "status" "TranslationJobStatus" NOT NULL DEFAULT 'PENDING',
    "placeholder" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "translation_jobs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ai_summary_versions_meetingId_version_format_key" ON "ai_summary_versions"("meetingId", "version", "format");
CREATE UNIQUE INDEX "prompt_templates_slug_key" ON "prompt_templates"("slug");
CREATE UNIQUE INDEX "prompt_versions_templateId_version_key" ON "prompt_versions"("templateId", "version");

CREATE INDEX "transcript_segments_meetingId_idx" ON "transcript_segments"("meetingId");
CREATE INDEX "transcript_segments_speakerLabel_idx" ON "transcript_segments"("speakerLabel");
CREATE INDEX "transcript_segments_meetingId_startMs_idx" ON "transcript_segments"("meetingId", "startMs");
CREATE INDEX "ai_summary_versions_meetingId_idx" ON "ai_summary_versions"("meetingId");
CREATE INDEX "action_items_meetingId_idx" ON "action_items"("meetingId");
CREATE INDEX "action_items_ownerUserId_idx" ON "action_items"("ownerUserId");
CREATE INDEX "action_items_status_idx" ON "action_items"("status");
CREATE INDEX "meeting_insights_meetingId_idx" ON "meeting_insights"("meetingId");
CREATE INDEX "speaker_insights_meetingId_idx" ON "speaker_insights"("meetingId");
CREATE INDEX "ai_jobs_meetingId_idx" ON "ai_jobs"("meetingId");
CREATE INDEX "ai_jobs_status_idx" ON "ai_jobs"("status");
CREATE INDEX "ai_usage_logs_meetingId_idx" ON "ai_usage_logs"("meetingId");
CREATE INDEX "ai_usage_logs_userId_idx" ON "ai_usage_logs"("userId");
CREATE INDEX "translation_jobs_meetingId_idx" ON "translation_jobs"("meetingId");

-- AddForeignKey
ALTER TABLE "transcript_segments" ADD CONSTRAINT "transcript_segments_meetingId_fkey" FOREIGN KEY ("meetingId") REFERENCES "meetings"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ai_summary_versions" ADD CONSTRAINT "ai_summary_versions_meetingId_fkey" FOREIGN KEY ("meetingId") REFERENCES "meetings"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "action_items" ADD CONSTRAINT "action_items_meetingId_fkey" FOREIGN KEY ("meetingId") REFERENCES "meetings"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "action_items" ADD CONSTRAINT "action_items_summaryVersionId_fkey" FOREIGN KEY ("summaryVersionId") REFERENCES "ai_summary_versions"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "action_items" ADD CONSTRAINT "action_items_ownerUserId_fkey" FOREIGN KEY ("ownerUserId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "meeting_insights" ADD CONSTRAINT "meeting_insights_meetingId_fkey" FOREIGN KEY ("meetingId") REFERENCES "meetings"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "speaker_insights" ADD CONSTRAINT "speaker_insights_meetingId_fkey" FOREIGN KEY ("meetingId") REFERENCES "meetings"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ai_jobs" ADD CONSTRAINT "ai_jobs_meetingId_fkey" FOREIGN KEY ("meetingId") REFERENCES "meetings"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ai_jobs" ADD CONSTRAINT "ai_jobs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ai_usage_logs" ADD CONSTRAINT "ai_usage_logs_meetingId_fkey" FOREIGN KEY ("meetingId") REFERENCES "meetings"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ai_usage_logs" ADD CONSTRAINT "ai_usage_logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "prompt_versions" ADD CONSTRAINT "prompt_versions_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "prompt_templates"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "translation_jobs" ADD CONSTRAINT "translation_jobs_meetingId_fkey" FOREIGN KEY ("meetingId") REFERENCES "meetings"("id") ON DELETE CASCADE ON UPDATE CASCADE;
