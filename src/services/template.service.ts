import "server-only";

import type { Prisma } from "@prisma/client";

import { MEETING_TEMPLATES } from "@/config/meeting-templates";
import { prisma } from "@/lib/db";
import type { MeetingTemplateRecord } from "@/types/meeting.types";

function mapDbTemplate(t: {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  icon: string | null;
  durationMin: number;
  maxParticipants: number;
  settings: unknown;
  isFavorite: boolean;
  createdAt: Date;
  updatedAt: Date;
}): MeetingTemplateRecord {
  return {
    id: t.id,
    userId: t.userId,
    name: t.name,
    description: t.description,
    icon: t.icon,
    durationMin: t.durationMin,
    maxParticipants: t.maxParticipants,
    settings: (t.settings as Record<string, unknown>) ?? {},
    isFavorite: t.isFavorite,
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
  };
}

function mapBuiltIn(): MeetingTemplateRecord[] {
  return MEETING_TEMPLATES.map((t) => ({
    id: t.id,
    userId: "system",
    name: t.name,
    description: t.description,
    icon: t.icon,
    durationMin: t.duration,
    maxParticipants: t.maxParticipants,
    settings: t.settings,
    isFavorite: false,
    createdAt: new Date(0).toISOString(),
    updatedAt: new Date(0).toISOString(),
    isBuiltIn: true,
  }));
}

export const templateService = {
  async list(userId: string): Promise<MeetingTemplateRecord[]> {
    const custom = await prisma.meetingTemplate.findMany({
      where: { userId, deletedAt: null },
      orderBy: [{ isFavorite: "desc" }, { updatedAt: "desc" }],
    });
    return [...mapBuiltIn(), ...custom.map(mapDbTemplate)];
  },

  async getById(userId: string, templateId: string): Promise<MeetingTemplateRecord | null> {
    const builtIn = mapBuiltIn().find((t) => t.id === templateId);
    if (builtIn) return builtIn;

    const t = await prisma.meetingTemplate.findFirst({
      where: { id: templateId, userId, deletedAt: null },
    });
    return t ? mapDbTemplate(t) : null;
  },

  async create(
    userId: string,
    data: {
      name: string;
      description?: string;
      icon?: string;
      durationMin?: number;
      maxParticipants?: number;
      settings?: Record<string, unknown>;
      isFavorite?: boolean;
    },
  ): Promise<MeetingTemplateRecord> {
    const t = await prisma.meetingTemplate.create({
      data: {
        userId,
        name: data.name,
        description: data.description,
        icon: data.icon,
        durationMin: data.durationMin ?? 60,
        maxParticipants: data.maxParticipants ?? 50,
        settings: (data.settings ?? {}) as Prisma.InputJsonValue,
        isFavorite: data.isFavorite ?? false,
      },
    });
    return mapDbTemplate(t);
  },

  async update(
    userId: string,
    templateId: string,
    data: Partial<{
      name: string;
      description: string;
      icon: string;
      durationMin: number;
      maxParticipants: number;
      settings: Record<string, unknown>;
      isFavorite: boolean;
    }>,
  ): Promise<MeetingTemplateRecord> {
    const existing = await prisma.meetingTemplate.findFirst({
      where: { id: templateId, userId, deletedAt: null },
    });
    if (!existing) throw new Error("Template not found");

    const t = await prisma.meetingTemplate.update({
      where: { id: templateId },
      data: {
        name: data.name,
        description: data.description,
        icon: data.icon,
        durationMin: data.durationMin,
        maxParticipants: data.maxParticipants,
        settings: data.settings ? (data.settings as Prisma.InputJsonValue) : undefined,
        isFavorite: data.isFavorite,
      },
    });
    return mapDbTemplate(t);
  },

  async delete(userId: string, templateId: string): Promise<void> {
    const existing = await prisma.meetingTemplate.findFirst({
      where: { id: templateId, userId, deletedAt: null },
    });
    if (!existing) throw new Error("Template not found");
    await prisma.meetingTemplate.update({
      where: { id: templateId },
      data: { deletedAt: new Date() },
    });
  },

  async duplicate(userId: string, templateId: string): Promise<MeetingTemplateRecord> {
    const source = await this.getById(userId, templateId);
    if (!source) throw new Error("Template not found");
    if (source.isBuiltIn) {
      return this.create(userId, {
        name: `${source.name} (Copy)`,
        description: source.description ?? undefined,
        icon: source.icon ?? undefined,
        durationMin: source.durationMin,
        maxParticipants: source.maxParticipants,
        settings: source.settings,
      });
    }
    return this.create(userId, {
      name: `${source.name} (Copy)`,
      description: source.description ?? undefined,
      icon: source.icon ?? undefined,
      durationMin: source.durationMin,
      maxParticipants: source.maxParticipants,
      settings: source.settings,
    });
  },

  async toggleFavorite(userId: string, templateId: string): Promise<boolean> {
    const existing = await prisma.meetingTemplate.findFirst({
      where: { id: templateId, userId, deletedAt: null },
    });
    if (!existing) throw new Error("Template not found");
    const updated = await prisma.meetingTemplate.update({
      where: { id: templateId },
      data: { isFavorite: !existing.isFavorite },
    });
    return updated.isFavorite;
  },
};
