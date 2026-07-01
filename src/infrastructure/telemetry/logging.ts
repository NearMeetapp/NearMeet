const SENSITIVE_KEYS = ["password", "token", "secret", "apiKey", "authorization", "creditCard"];

function maskValue(key: string, value: unknown): unknown {
  if (SENSITIVE_KEYS.some((k) => key.toLowerCase().includes(k))) return "[REDACTED]";
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    return maskObject(value as Record<string, unknown>);
  }
  return value;
}

export function maskObject(obj: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    out[k] = maskValue(k, v);
  }
  return out;
}

export interface StructuredLogContext {
  requestId?: string;
  correlationId?: string;
  userId?: string;
  organizationId?: string;
  meetingId?: string;
  region?: string;
  [key: string]: unknown;
}

const SAMPLE_RATE = Number(process.env.LOG_SAMPLE_RATE ?? 1);

export function shouldSample(): boolean {
  if (SAMPLE_RATE >= 1) return true;
  return Math.random() < SAMPLE_RATE;
}

export function enrichLogContext(ctx: StructuredLogContext): StructuredLogContext {
  return maskObject(ctx) as StructuredLogContext;
}
