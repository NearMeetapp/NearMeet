-- Step 12: Enterprise Communication Platform
-- CreateEnum
CREATE TYPE "EmailTemplateKind" AS ENUM ('MEETING_INVITATION', 'MEETING_REMINDER', 'MEETING_UPDATED', 'MEETING_CANCELLED', 'MEETING_RESCHEDULED', 'MEETING_STARTING_SOON', 'THANK_YOU', 'HOST_CONFIRMATION', 'PARTICIPANT_CONFIRMATION', 'WAITING_ROOM_APPROVAL', 'WAITING_ROOM_REJECTION', 'RECORDING_AVAILABLE', 'WORKSPACE_INVITATION', 'ORGANIZATION_INVITATION', 'PASSWORD_RESET', 'VERIFY_WALLET', 'NEWSLETTER');
CREATE TYPE "EmailLogStatus" AS ENUM ('QUEUED', 'SENT', 'DELIVERED', 'OPENED', 'BOUNCED', 'FAILED', 'CANCELLED');
CREATE TYPE "RsvpStatus" AS ENUM ('PENDING', 'ACCEPTED', 'MAYBE', 'DECLINED');
CREATE TYPE "ReminderJobKind" AS ENUM ('INVITATION', 'REMINDER', 'FOLLOW_UP', 'CANCELLATION', 'RESCHEDULE', 'RECORDING_AVAILABLE');
CREATE TYPE "ReminderJobStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED');

-- CreateTable (abbreviated - run `pnpm prisma migrate dev` for full migration)
-- See prisma/schema.prisma Step 12 models: email_logs, email_deliveries, email_preferences,
-- calendar_exports, reminder_jobs, rsvps, meeting_attendance, email_templates, template_versions
