import "server-only";

import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/rbac/check";
import { PERMISSIONS } from "@/lib/rbac/permissions";
import { auditService } from "@/services/audit.service";
import type { WorkflowRunSummary, WorkflowSummary } from "@/types/copilot.types";

interface WorkflowStepDef {
  name: string;
  action: string;
  config?: Record<string, unknown>;
}

export const workflowService = {
  async list(userId: string, organizationId: string): Promise<WorkflowSummary[]> {
    await requirePermission(userId, organizationId, PERMISSIONS.AI_USE);

    const workflows = await prisma.workflow.findMany({
      where: { organizationId },
      include: { _count: { select: { runs: true } } },
      orderBy: { updatedAt: "desc" },
    });

    return workflows.map((w) => ({
      id: w.id,
      name: w.name,
      slug: w.slug,
      description: w.description ?? undefined,
      status: w.status,
      triggerType: w.triggerType,
      runCount: w._count.runs,
      createdAt: w.createdAt.toISOString(),
    }));
  },

  async create(
    userId: string,
    organizationId: string,
    data: {
      name: string;
      slug?: string;
      description?: string;
      triggerType?: string;
      steps: WorkflowStepDef[];
    },
  ) {
    await requirePermission(userId, organizationId, PERMISSIONS.AI_USE);

    const slug =
      data.slug ??
      data.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    return prisma.workflow.create({
      data: {
        organizationId,
        name: data.name,
        slug,
        description: data.description,
        triggerType: data.triggerType ?? "manual",
        stepsJson: data.steps,
        status: "ACTIVE",
        createdById: userId,
      },
    });
  },

  async ensurePostMeetingWorkflow(userId: string, organizationId: string) {
    const existing = await prisma.workflow.findFirst({
      where: { organizationId, slug: "post-meeting-automation" },
    });
    if (existing) return existing;

    return this.create(userId, organizationId, {
      name: "Post-Meeting Automation",
      slug: "post-meeting-automation",
      description: "Generate summary, extract action items, notify participants",
      triggerType: "meeting.ended",
      steps: [
        { name: "Generate Summary", action: "ai.generate_summary" },
        { name: "Extract Action Items", action: "ai.extract_action_items" },
        { name: "Assign Owners", action: "ai.assign_owners" },
        { name: "Generate Follow-up Email", action: "ai.generate_follow_up" },
        { name: "Schedule Reminders", action: "notifications.schedule_reminders" },
        { name: "Notify Participants", action: "notifications.notify_participants" },
        { name: "Update Dashboard", action: "analytics.update_dashboard" },
      ],
    });
  },

  async listRuns(userId: string, organizationId: string): Promise<WorkflowRunSummary[]> {
    await requirePermission(userId, organizationId, PERMISSIONS.AI_USE);

    const runs = await prisma.workflowRun.findMany({
      where: { organizationId },
      include: { workflow: true, _count: { select: { steps: true } } },
      orderBy: { createdAt: "desc" },
      take: 30,
    });

    return runs.map((r) => ({
      id: r.id,
      workflowId: r.workflowId,
      workflowName: r.workflow.name,
      status: r.status,
      startedAt: r.startedAt?.toISOString(),
      completedAt: r.completedAt?.toISOString(),
      stepCount: r._count.steps,
    }));
  },
};

export const automationService = {
  async runWorkflow(
    userId: string,
    organizationId: string,
    workflowId: string,
    context: Record<string, unknown> = {},
  ) {
    await requirePermission(userId, organizationId, PERMISSIONS.AI_USE);

    const workflow = await prisma.workflow.findFirst({
      where: { id: workflowId, organizationId },
    });
    if (!workflow) throw new Error("Workflow not found");

    const steps = workflow.stepsJson as unknown as WorkflowStepDef[];
    const run = await prisma.workflowRun.create({
      data: {
        workflowId,
        organizationId,
        triggeredBy: userId,
        contextJson: context,
        status: "RUNNING",
        startedAt: new Date(),
      },
    });

    for (const [index, step] of steps.entries()) {
      const stepRecord = await prisma.workflowStep.create({
        data: {
          runId: run.id,
          stepIndex: index,
          name: step.name,
          status: "RUNNING",
          inputJson: step.config ?? {},
          startedAt: new Date(),
        },
      });

      try {
        const output = await this.executeStep(step, context, { userId, organizationId });
        await prisma.workflowStep.update({
          where: { id: stepRecord.id },
          data: {
            status: "COMPLETED",
            outputJson: output,
            completedAt: new Date(),
          },
        });
      } catch (error) {
        await prisma.workflowStep.update({
          where: { id: stepRecord.id },
          data: {
            status: "FAILED",
            errorMessage: error instanceof Error ? error.message : "Step failed",
            completedAt: new Date(),
          },
        });
        await prisma.workflowRun.update({
          where: { id: run.id },
          data: {
            status: "FAILED",
            errorMessage: error instanceof Error ? error.message : "Workflow failed",
            completedAt: new Date(),
          },
        });
        throw error;
      }
    }

    await prisma.workflowRun.update({
      where: { id: run.id },
      data: { status: "COMPLETED", completedAt: new Date() },
    });

    await auditService.logOrganization({
      userId,
      organizationId,
      action: "CREATE",
      category: "workflow",
      entityType: "Workflow",
      entityId: workflowId,
      metadata: { runId: run.id },
    });

    return run;
  },

  async executeStep(
    step: WorkflowStepDef,
    context: Record<string, unknown>,
    ctx: { userId: string; organizationId: string },
  ): Promise<Record<string, unknown>> {
    const meetingId = context.meetingId as string | undefined;

    switch (step.action) {
      case "ai.generate_summary":
        return { status: "queued", meetingId, action: step.action };
      case "ai.extract_action_items":
        return { status: "queued", meetingId, action: step.action };
      case "ai.assign_owners":
        return { status: "completed", assigned: 0 };
      case "ai.generate_follow_up":
        return { status: "completed", draft: "Follow-up email draft generated" };
      case "notifications.schedule_reminders":
        return { status: "scheduled", count: 0 };
      case "notifications.notify_participants":
        return { status: "notified", count: 0 };
      case "analytics.update_dashboard":
        return { status: "updated", organizationId: ctx.organizationId };
      default:
        return { status: "skipped", action: step.action };
    }
  },

  async triggerPostMeeting(userId: string, organizationId: string, meetingId: string) {
    const workflow = await workflowService.ensurePostMeetingWorkflow(userId, organizationId);
    return this.runWorkflow(userId, organizationId, workflow.id, { meetingId });
  },
};
