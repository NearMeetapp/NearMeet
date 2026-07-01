import "server-only";

export interface RetryOptions {
  maxAttempts?: number;
  baseDelayMs?: number;
  maxDelayMs?: number;
  onRetry?: (attempt: number, error: unknown) => void;
}

const DEFAULT_MAX_ATTEMPTS = 5;
const DEFAULT_BASE_DELAY_MS = 100;
const DEFAULT_MAX_DELAY_MS = 5000;

function isRetryableError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;

  const message = error.message.toLowerCase();
  const retryablePatterns = [
    "connection",
    "timeout",
    "econnreset",
    "econnrefused",
    "etimedout",
    "too many connections",
    "can't reach database",
    "p1001",
    "p1002",
    "p1008",
    "p1017",
    "p2024",
  ];

  return retryablePatterns.some((pattern) => message.includes(pattern));
}

function calculateDelay(attempt: number, baseDelayMs: number, maxDelayMs: number): number {
  const exponential = baseDelayMs * Math.pow(2, attempt - 1);
  const jitter = Math.random() * baseDelayMs;
  return Math.min(exponential + jitter, maxDelayMs);
}

export async function withRetry<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {},
): Promise<T> {
  const maxAttempts = options.maxAttempts ?? DEFAULT_MAX_ATTEMPTS;
  const baseDelayMs = options.baseDelayMs ?? DEFAULT_BASE_DELAY_MS;
  const maxDelayMs = options.maxDelayMs ?? DEFAULT_MAX_DELAY_MS;

  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      if (attempt === maxAttempts || !isRetryableError(error)) {
        throw error;
      }

      options.onRetry?.(attempt, error);

      const delay = calculateDelay(attempt, baseDelayMs, maxDelayMs);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw lastError;
}

export async function connectWithRetry<T>(
  connectFn: () => Promise<T>,
  options?: RetryOptions,
): Promise<T> {
  return withRetry(connectFn, {
    maxAttempts: 5,
    baseDelayMs: 200,
    maxDelayMs: 8000,
    ...options,
    onRetry: (attempt, error) => {
      console.warn(`[db] Connection attempt ${attempt} failed, retrying...`, error);
      options?.onRetry?.(attempt, error);
    },
  });
}
