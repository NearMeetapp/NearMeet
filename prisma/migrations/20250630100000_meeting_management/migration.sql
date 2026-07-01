-- Step 9: Meeting management — metadata, templates, favorites

ALTER TABLE "meetings" ADD COLUMN IF NOT EXISTS "metadata" JSONB;

CREATE TABLE IF NOT EXISTS "meeting_templates" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "icon" TEXT,
    "durationMin" INTEGER NOT NULL DEFAULT 60,
    "maxParticipants" INTEGER NOT NULL DEFAULT 50,
    "settings" JSONB NOT NULL,
    "isFavorite" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "meeting_templates_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "meeting_templates_userId_idx" ON "meeting_templates"("userId");
CREATE INDEX IF NOT EXISTS "meeting_templates_createdAt_idx" ON "meeting_templates"("createdAt");

ALTER TABLE "meeting_templates" DROP CONSTRAINT IF EXISTS "meeting_templates_userId_fkey";
ALTER TABLE "meeting_templates" ADD CONSTRAINT "meeting_templates_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE IF NOT EXISTS "meeting_favorites" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "meetingId" UUID NOT NULL,
    "isPinned" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "meeting_favorites_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "meeting_favorites_userId_meetingId_key" ON "meeting_favorites"("userId", "meetingId");
CREATE INDEX IF NOT EXISTS "meeting_favorites_userId_idx" ON "meeting_favorites"("userId");
CREATE INDEX IF NOT EXISTS "meeting_favorites_meetingId_idx" ON "meeting_favorites"("meetingId");

ALTER TABLE "meeting_favorites" DROP CONSTRAINT IF EXISTS "meeting_favorites_userId_fkey";
ALTER TABLE "meeting_favorites" ADD CONSTRAINT "meeting_favorites_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "meeting_favorites" DROP CONSTRAINT IF EXISTS "meeting_favorites_meetingId_fkey";
ALTER TABLE "meeting_favorites" ADD CONSTRAINT "meeting_favorites_meetingId_fkey"
    FOREIGN KEY ("meetingId") REFERENCES "meetings"("id") ON DELETE CASCADE ON UPDATE CASCADE;
