import type { PlanTier } from "@prisma/client";

export type PlanLimits = {
  maxMeetings: number;
  maxParticipants: number;
  recordingHours: number;
  storageGb: number;
  aiCredits: number;
  maxOrganizations: number;
  maxProjects: number;
  apiRequests: number;
  pluginInstallations: number;
  maxIntegrations: number;
  maxSeats: number;
};

export type PlanFeatures = {
  ai: boolean;
  recording: boolean;
  copilot: boolean;
  smartContract: boolean;
  developerPlatform: boolean;
  marketplace: boolean;
  enterpriseWorkspace: boolean;
  customBranding: boolean;
  analytics: boolean;
};

export const SAAS_PLANS: Array<{
  slug: string;
  name: string;
  tier: PlanTier;
  priceMonthlyCents: number;
  priceYearlyCents: number;
  supportLevel: string;
  limits: PlanLimits;
  features: PlanFeatures;
}> = [
  {
    slug: "free",
    name: "Free",
    tier: "FREE",
    priceMonthlyCents: 0,
    priceYearlyCents: 0,
    supportLevel: "community",
    limits: {
      maxMeetings: 10,
      maxParticipants: 25,
      recordingHours: 0,
      storageGb: 1,
      aiCredits: 100,
      maxOrganizations: 1,
      maxProjects: 3,
      apiRequests: 1000,
      pluginInstallations: 0,
      maxIntegrations: 1,
      maxSeats: 5,
    },
    features: {
      ai: false,
      recording: false,
      copilot: false,
      smartContract: false,
      developerPlatform: false,
      marketplace: false,
      enterpriseWorkspace: true,
      customBranding: false,
      analytics: false,
    },
  },
  {
    slug: "starter",
    name: "Starter",
    tier: "STARTER",
    priceMonthlyCents: 1900,
    priceYearlyCents: 19000,
    supportLevel: "email",
    limits: {
      maxMeetings: 50,
      maxParticipants: 50,
      recordingHours: 10,
      storageGb: 10,
      aiCredits: 1000,
      maxOrganizations: 1,
      maxProjects: 10,
      apiRequests: 10000,
      pluginInstallations: 3,
      maxIntegrations: 3,
      maxSeats: 15,
    },
    features: {
      ai: true,
      recording: true,
      copilot: false,
      smartContract: false,
      developerPlatform: false,
      marketplace: true,
      enterpriseWorkspace: true,
      customBranding: false,
      analytics: true,
    },
  },
  {
    slug: "professional",
    name: "Professional",
    tier: "PROFESSIONAL",
    priceMonthlyCents: 4900,
    priceYearlyCents: 49000,
    supportLevel: "priority",
    limits: {
      maxMeetings: 200,
      maxParticipants: 100,
      recordingHours: 50,
      storageGb: 50,
      aiCredits: 10000,
      maxOrganizations: 1,
      maxProjects: 50,
      apiRequests: 100000,
      pluginInstallations: 10,
      maxIntegrations: 10,
      maxSeats: 50,
    },
    features: {
      ai: true,
      recording: true,
      copilot: true,
      smartContract: true,
      developerPlatform: true,
      marketplace: true,
      enterpriseWorkspace: true,
      customBranding: true,
      analytics: true,
    },
  },
  {
    slug: "business",
    name: "Business",
    tier: "BUSINESS",
    priceMonthlyCents: 9900,
    priceYearlyCents: 99000,
    supportLevel: "priority",
    limits: {
      maxMeetings: 1000,
      maxParticipants: 250,
      recordingHours: 200,
      storageGb: 200,
      aiCredits: 50000,
      maxOrganizations: 3,
      maxProjects: 200,
      apiRequests: 500000,
      pluginInstallations: 50,
      maxIntegrations: 25,
      maxSeats: 200,
    },
    features: {
      ai: true,
      recording: true,
      copilot: true,
      smartContract: true,
      developerPlatform: true,
      marketplace: true,
      enterpriseWorkspace: true,
      customBranding: true,
      analytics: true,
    },
  },
  {
    slug: "enterprise",
    name: "Enterprise",
    tier: "ENTERPRISE",
    priceMonthlyCents: 0,
    priceYearlyCents: 0,
    supportLevel: "dedicated",
    limits: {
      maxMeetings: -1,
      maxParticipants: -1,
      recordingHours: -1,
      storageGb: -1,
      aiCredits: -1,
      maxOrganizations: -1,
      maxProjects: -1,
      apiRequests: -1,
      pluginInstallations: -1,
      maxIntegrations: -1,
      maxSeats: -1,
    },
    features: {
      ai: true,
      recording: true,
      copilot: true,
      smartContract: true,
      developerPlatform: true,
      marketplace: true,
      enterpriseWorkspace: true,
      customBranding: true,
      analytics: true,
    },
  },
];

export const FEATURE_KEYS = [
  "ai",
  "recording",
  "copilot",
  "smartContract",
  "developerPlatform",
  "marketplace",
  "enterpriseWorkspace",
  "customBranding",
  "analytics",
] as const;

export type FeatureKey = (typeof FEATURE_KEYS)[number];

export function isUnlimited(value: number): boolean {
  return value < 0;
}

export function withinLimit(used: number, limit: number): boolean {
  if (isUnlimited(limit)) return true;
  return used < limit;
}
