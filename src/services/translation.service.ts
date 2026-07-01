import "server-only";

import { prisma } from "@/lib/db";

/** Translation architecture — live translation not implemented (Step 14 scope). */
export const translationService = {
  async createJob(meetingId: string, targetLanguage: string, sourceLanguage = "en") {
    return prisma.translationJob.create({
      data: {
        meetingId,
        sourceLanguage,
        targetLanguage,
        status: "PENDING",
        placeholder: "Translated transcript will appear here when translation pipeline is enabled.",
        metadata: { architectureOnly: true },
      },
    });
  },

  async listJobs(meetingId: string) {
    return prisma.translationJob.findMany({
      where: { meetingId },
      orderBy: { createdAt: "desc" },
    });
  },

  async getSupportedLanguages() {
    return [
      { code: "en", label: "English" },
      { code: "es", label: "Spanish" },
      { code: "fr", label: "French" },
      { code: "de", label: "German" },
      { code: "ja", label: "Japanese" },
      { code: "ko", label: "Korean" },
      { code: "zh", label: "Chinese" },
    ];
  },
};
