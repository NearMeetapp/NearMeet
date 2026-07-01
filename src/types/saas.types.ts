export type SaasPlanSummary = {
  id: string;
  slug: string;
  name: string;
  tier: string;
  priceMonthlyCents: number;
  priceYearlyCents: number;
  supportLevel: string;
  limits: Record<string, number>;
  features: Record<string, boolean>;
};

export type SubscriptionSummary = {
  id: string;
  organizationId: string;
  planSlug: string;
  planName: string;
  tier: string;
  status: string;
  seatCount: number;
  billingCycle: string;
  currentPeriodEnd?: string | null;
  trialEndsAt?: string | null;
  cancelAtPeriodEnd: boolean;
};

export type UsageSummary = {
  meetingMinutes: number;
  storageGb: number;
  bandwidthGb: number;
  recordingHours: number;
  aiTokens: number;
  aiRequests: number;
  apiRequests: number;
  limits: Record<string, number>;
  percentUsed: Record<string, number>;
};

export type InvoiceSummary = {
  id: string;
  number: string;
  amountCents: number;
  currency: string;
  status: string;
  issuedAt: string;
  dueAt?: string | null;
  paidAt?: string | null;
};

export type SeatSummary = {
  id: string;
  userId?: string | null;
  email?: string | null;
  status: string;
  assignedAt?: string | null;
};

export type PlatformMetrics = {
  dau: number;
  mau: number;
  organizations: number;
  meetings: number;
  activeSubscriptions: number;
  revenueCents: number;
  storageGb: number;
  apiRequests: number;
  growthRate: number;
};

export type QuotaCheckResult = {
  allowed: boolean;
  metric: string;
  used: number;
  limit: number;
  upgradeRequired: boolean;
  message?: string;
};

export type RevenueSummary = {
  totalRevenueCents: number;
  mrrCents: number;
  planDistribution: Array<{ tier: string; count: number }>;
  usageByMetric: Record<string, number>;
};
