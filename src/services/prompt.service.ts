import "server-only";

import type { AIUsageType } from "@prisma/client";

import { prisma } from "@/lib/db";
import {
  SUMMARY_SYSTEM_PROMPT,
  buildSummaryUserPrompt,
} from "@/lib/ai/prompts/summary.prompt";
import {
  ACTION_ITEMS_SYSTEM_PROMPT,
} from "@/lib/ai/prompts/action-items.prompt";
import { AGENDA_SYSTEM_PROMPT } from "@/lib/ai/prompts/agenda.prompt";

const DEFAULT_TEMPLATES: Array<{
  slug: string;
  name: string;
  category: AIUsageType;
  content: string;
}> = [
  { slug: "summary", name: "Meeting Summary", category: "SUMMARY", content: SUMMARY_SYSTEM_PROMPT },
  { slug: "action-items", name: "Action Items", category: "ACTION_ITEMS", content: ACTION_ITEMS_SYSTEM_PROMPT },
  { slug: "agenda", name: "Agenda Generator", category: "AGENDA", content: AGENDA_SYSTEM_PROMPT },
];

export const promptService = {
  async ensureDefaults() {
    for (const t of DEFAULT_TEMPLATES) {
      const existing = await prisma.promptTemplate.findUnique({ where: { slug: t.slug } });
      if (!existing) {
        await prisma.promptTemplate.create({
          data: {
            slug: t.slug,
            name: t.name,
            category: t.category,
            versions: {
              create: { version: 1, content: t.content, isActive: true },
            },
          },
        });
      }
    }
  },

  async getActivePrompt(slug: string) {
    const template = await prisma.promptTemplate.findUnique({
      where: { slug },
      include: {
        versions: { where: { isActive: true }, orderBy: { version: "desc" }, take: 1 },
      },
    });
    return template?.versions[0]?.content ?? null;
  },

  async listTemplates() {
    return prisma.promptTemplate.findMany({
      where: { isActive: true },
      include: {
        versions: { where: { isActive: true }, orderBy: { version: "desc" }, take: 1 },
      },
    });
  },

  buildSummaryPrompt: buildSummaryUserPrompt,
};
