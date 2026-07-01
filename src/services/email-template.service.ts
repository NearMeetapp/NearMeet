import "server-only";

import { prisma } from "@/lib/db";

export const emailTemplateService = {
  async ensureDefaults() {
    const kinds = [
      "MEETING_INVITATION",
      "MEETING_REMINDER",
      "MEETING_CANCELLED",
      "MEETING_RESCHEDULED",
    ] as const;

    for (const kind of kinds) {
      const template = await prisma.emailTemplate.upsert({
        where: { kind },
        create: { kind, name: kind.replace(/_/g, " ") },
        update: {},
      });

      const versionCount = await prisma.templateVersion.count({
        where: { templateId: template.id },
      });

      if (versionCount === 0) {
        await prisma.templateVersion.create({
          data: {
            templateId: template.id,
            version: 1,
            subject: kind.replace(/_/g, " "),
          },
        });
      }
    }
  },
};
