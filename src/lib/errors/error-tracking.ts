/** Optional Sentry module shape — loaded dynamically when package is installed. */
interface SentryModule {
  init: (options: Record<string, unknown>) => void;
  captureException: (error: unknown, context?: { extra?: Record<string, unknown> }) => void;
  captureMessage: (message: string, level?: string) => void;
  setUser: (user: { id: string; username?: string }) => void;
}

async function loadSentry(): Promise<SentryModule | null> {
  try {
    const spec = "@sentry/nextjs";
    const mod = (await import(/* webpackIgnore: true */ spec)) as SentryModule;
    return mod;
  } catch {
    return null;
  }
}

export interface ErrorTrackingProvider {
  name: string;
  captureException(error: unknown, context?: Record<string, unknown>): void;
  captureMessage(message: string, level?: "info" | "warning" | "error"): void;
  setUser?(user: { id: string; wallet?: string }): void;
}

class NoopErrorTracking implements ErrorTrackingProvider {
  name = "noop";
  captureException(error: unknown, context?: Record<string, unknown>) {
    if (process.env.NODE_ENV === "development") {
      console.error("[error-tracking]", error, context);
    }
  }
  captureMessage(message: string) {
    if (process.env.NODE_ENV === "development") {
      console.warn("[error-tracking]", message);
    }
  }
}

let provider: ErrorTrackingProvider = new NoopErrorTracking();

export function registerErrorTracking(p: ErrorTrackingProvider) {
  provider = p;
}

export const errorTracking: ErrorTrackingProvider = {
  name: "proxy",
  captureException(error, context) {
    provider.captureException(error, context);
  },
  captureMessage(message, level) {
    provider.captureMessage(message, level);
  },
  setUser(user) {
    provider.setUser?.(user);
  },
};

/** Initialize Sentry when SENTRY_DSN is configured (optional). */
export async function initErrorTracking() {
  const dsn = process.env.SENTRY_DSN;
  if (!dsn) return;

  const Sentry = await loadSentry();
  if (!Sentry) return;

  Sentry.init({
    dsn,
    environment: process.env.SENTRY_ENVIRONMENT ?? process.env.NODE_ENV ?? "development",
    tracesSampleRate: Number(process.env.SENTRY_TRACES_SAMPLE_RATE ?? 0.1),
    enabled: process.env.NODE_ENV === "production" || process.env.SENTRY_ENABLED === "true",
  });
  registerErrorTracking({
    name: "sentry",
    captureException(error, context) {
      Sentry.captureException(error, { extra: context });
    },
    captureMessage(message, level = "error") {
      Sentry.captureMessage(message, level);
    },
    setUser(user) {
      Sentry.setUser({ id: user.id, username: user.wallet });
    },
  });
}
