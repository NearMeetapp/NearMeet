-- Production improvements: optimistic concurrency, LiveKit fields, analytics events, AI metadata, Web3 fields

-- CreateEnum
CREATE TYPE "NearNetwork" AS ENUM ('TESTNET', 'MAINNET');

-- CreateEnum
CREATE TYPE "AIProcessingStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "MeetingEventType" AS ENUM ('JOINED', 'LEFT', 'MUTED', 'UNMUTED', 'CAMERA_ON', 'CAMERA_OFF', 'SCREEN_SHARE_START', 'SCREEN_SHARE_STOP', 'RECORDING_STARTED', 'RECORDING_ENDED', 'NETWORK_CHANGED', 'RAISE_HAND', 'LOWER_HAND', 'ADMITTED', 'REMOVED');

-- AlterTable: optimistic concurrency
ALTER TABLE "users" ADD COLUMN "version" INTEGER NOT NULL DEFAULT 1;
ALTER TABLE "workspaces" ADD COLUMN "version" INTEGER NOT NULL DEFAULT 1;
ALTER TABLE "meetings" ADD COLUMN "version" INTEGER NOT NULL DEFAULT 1;

-- AlterTable: LiveKit room metadata
ALTER TABLE "meetings" ADD COLUMN "livekitRoomName" TEXT;
ALTER TABLE "meetings" ADD COLUMN "livekitRoomSid" TEXT;
ALTER TABLE "meetings" ADD COLUMN "livekitCreatedAt" TIMESTAMP(3);
ALTER TABLE "meetings" ADD COLUMN "livekitEndedAt" TIMESTAMP(3);

-- Migrate existing livekitRoom data
UPDATE "meetings" SET "livekitRoomName" = "livekitRoom" WHERE "livekitRoom" IS NOT NULL;
ALTER TABLE "meetings" DROP COLUMN "livekitRoom";

CREATE INDEX "meetings_livekitRoomSid_idx" ON "meetings"("livekitRoomSid");
CREATE INDEX "meetings_livekitRoomName_idx" ON "meetings"("livekitRoomName");

-- AlterTable: AI transcript metadata
ALTER TABLE "meeting_transcripts" ADD COLUMN "processingStatus" "AIProcessingStatus" NOT NULL DEFAULT 'PENDING';
ALTER TABLE "meeting_transcripts" ADD COLUMN "modelName" TEXT;
ALTER TABLE "meeting_transcripts" ADD COLUMN "promptTokens" INTEGER;
ALTER TABLE "meeting_transcripts" ADD COLUMN "completionTokens" INTEGER;

-- AlterTable: AI summary metadata
ALTER TABLE "meeting_summaries" ADD COLUMN "summaryVersion" INTEGER NOT NULL DEFAULT 1;
ALTER TABLE "meeting_summaries" ADD COLUMN "modelName" TEXT;
ALTER TABLE "meeting_summaries" ADD COLUMN "promptTokens" INTEGER;
ALTER TABLE "meeting_summaries" ADD COLUMN "completionTokens" INTEGER;
ALTER TABLE "meeting_summaries" ADD COLUMN "totalTokens" INTEGER;
ALTER TABLE "meeting_summaries" ADD COLUMN "processingStatus" "AIProcessingStatus" NOT NULL DEFAULT 'PENDING';

UPDATE "meeting_summaries" SET "modelName" = "model", "totalTokens" = "tokens" WHERE "model" IS NOT NULL OR "tokens" IS NOT NULL;
ALTER TABLE "meeting_summaries" DROP COLUMN "model";
ALTER TABLE "meeting_summaries" DROP COLUMN "tokens";

-- AlterTable: transcript chunks
ALTER TABLE "meeting_transcript_chunks" ADD COLUMN "language" TEXT NOT NULL DEFAULT 'en';
ALTER TABLE "meeting_transcript_chunks" ADD COLUMN "processingStatus" "AIProcessingStatus" NOT NULL DEFAULT 'COMPLETED';
ALTER TABLE "meeting_transcript_chunks" ADD COLUMN "modelName" TEXT;

-- AlterTable: AI usage
ALTER TABLE "meeting_ai_usage" ADD COLUMN "modelName" TEXT;
ALTER TABLE "meeting_ai_usage" ADD COLUMN "promptTokens" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "meeting_ai_usage" ADD COLUMN "completionTokens" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "meeting_ai_usage" ADD COLUMN "totalTokens" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "meeting_ai_usage" ADD COLUMN "processingStatus" "AIProcessingStatus" NOT NULL DEFAULT 'COMPLETED';

UPDATE "meeting_ai_usage" SET "modelName" = "model", "totalTokens" = "tokens" WHERE "model" IS NOT NULL OR "tokens" IS NOT NULL;
ALTER TABLE "meeting_ai_usage" DROP COLUMN "model";
ALTER TABLE "meeting_ai_usage" DROP COLUMN "tokens";

-- AlterTable: on-chain meetings
ALTER TABLE "on_chain_meetings" ADD COLUMN "network" "NearNetwork" NOT NULL DEFAULT 'TESTNET';
ALTER TABLE "on_chain_meetings" ADD COLUMN "transactionHash" TEXT;
ALTER TABLE "on_chain_meetings" ADD COLUMN "verificationStatus" "OnChainStatus" NOT NULL DEFAULT 'PENDING';

UPDATE "on_chain_meetings" SET "transactionHash" = "txHash", "verificationStatus" = "status";
ALTER TABLE "on_chain_meetings" DROP COLUMN "txHash";
ALTER TABLE "on_chain_meetings" DROP COLUMN "status";

DROP INDEX IF EXISTS "on_chain_meetings_status_idx";
CREATE INDEX "on_chain_meetings_network_idx" ON "on_chain_meetings"("network");
CREATE INDEX "on_chain_meetings_verificationStatus_idx" ON "on_chain_meetings"("verificationStatus");
CREATE INDEX "on_chain_meetings_transactionHash_idx" ON "on_chain_meetings"("transactionHash");

-- CreateTable: meeting events (analytics)
CREATE TABLE "meeting_events" (
    "id" UUID NOT NULL,
    "meetingId" UUID NOT NULL,
    "userId" UUID,
    "participantId" UUID,
    "eventType" "MeetingEventType" NOT NULL,
    "metadata" JSONB,
    "occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "meeting_events_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "meeting_events_meetingId_idx" ON "meeting_events"("meetingId");
CREATE INDEX "meeting_events_userId_idx" ON "meeting_events"("userId");
CREATE INDEX "meeting_events_participantId_idx" ON "meeting_events"("participantId");
CREATE INDEX "meeting_events_eventType_idx" ON "meeting_events"("eventType");
CREATE INDEX "meeting_events_occurredAt_idx" ON "meeting_events"("occurredAt");
CREATE INDEX "meeting_events_createdAt_idx" ON "meeting_events"("createdAt");
CREATE INDEX "meeting_events_meetingId_eventType_idx" ON "meeting_events"("meetingId", "eventType");
CREATE INDEX "meeting_events_meetingId_occurredAt_idx" ON "meeting_events"("meetingId", "occurredAt");

ALTER TABLE "meeting_events" ADD CONSTRAINT "meeting_events_meetingId_fkey" FOREIGN KEY ("meetingId") REFERENCES "meetings"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "meeting_events" ADD CONSTRAINT "meeting_events_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "meeting_events" ADD CONSTRAINT "meeting_events_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "meeting_participants"("id") ON DELETE SET NULL ON UPDATE CASCADE;
