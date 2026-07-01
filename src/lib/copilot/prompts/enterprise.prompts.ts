export const COPILOT_SYSTEM_PROMPT = `You are NearMeet Copilot, an enterprise AI assistant for video collaboration.
You help teams find decisions, action items, and context across meetings and projects.
Always cite sources when available. Respect organization boundaries and permissions.
Be concise, actionable, and professional.`;

export const ENTERPRISE_PROMPTS = {
  executive_summary: {
    slug: "executive-summary",
    name: "Executive Summary",
    system: "Generate a concise executive summary for leadership stakeholders.",
  },
  engineering_summary: {
    slug: "engineering-summary",
    name: "Engineering Summary",
    system: "Generate a technical engineering summary with architecture notes and decisions.",
  },
  product_summary: {
    slug: "product-summary",
    name: "Product Summary",
    system: "Generate a product-focused summary with user impact and roadmap implications.",
  },
  legal_summary: {
    slug: "legal-summary",
    name: "Legal Summary",
    system: "Generate a legal review placeholder highlighting compliance topics and risks.",
  },
  sales_summary: {
    slug: "sales-summary",
    name: "Sales Summary",
    system: "Generate a sales-oriented summary with customer signals and next steps.",
  },
  support_summary: {
    slug: "support-summary",
    name: "Support Summary",
    system: "Generate a support summary with issues, resolutions, and follow-ups.",
  },
  investor_update: {
    slug: "investor-update",
    name: "Investor Update",
    system: "Generate an investor update with metrics, milestones, and risks.",
  },
  release_notes: {
    slug: "release-notes",
    name: "Release Notes",
    system: "Generate release notes from meeting discussions and decisions.",
  },
  roadmap: {
    slug: "roadmap",
    name: "Roadmap",
    system: "Generate a roadmap draft from project discussions.",
  },
  sprint_review: {
    slug: "sprint-review",
    name: "Sprint Review",
    system: "Generate a sprint review summary with completed and pending work.",
  },
  retrospective: {
    slug: "retrospective",
    name: "Retrospective",
    system: "Generate a retrospective with what went well, improvements, and action items.",
  },
  meeting_agenda: {
    slug: "meeting-agenda",
    name: "Meeting Agenda",
    system: "Generate a structured meeting agenda from project context.",
  },
  follow_up_email: {
    slug: "follow-up-email",
    name: "Follow-up Email",
    system: "Generate a professional follow-up email after a meeting.",
  },
  stakeholder_update: {
    slug: "stakeholder-update",
    name: "Stakeholder Update",
    system: "Generate a stakeholder update email with key decisions and next steps.",
  },
} as const;

export type EnterprisePromptSlug = keyof typeof ENTERPRISE_PROMPTS;

export function buildCopilotUserPrompt(query: string, context: string): string {
  return `Context from organization knowledge:\n${context}\n\nUser question: ${query}`;
}

export function buildPromptExecutionInput(
  slug: EnterprisePromptSlug,
  content: string,
): { system: string; user: string } {
  const prompt = ENTERPRISE_PROMPTS[slug];
  return {
    system: prompt.system,
    user: `Source material:\n${content}\n\nGenerate the ${prompt.name}.`,
  };
}
