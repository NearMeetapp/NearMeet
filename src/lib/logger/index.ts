type LogLevel = "debug" | "info" | "warn" | "error";

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  requestId?: string;
  correlationId?: string;
  context?: Record<string, unknown>;
}

const LOG_LEVEL = (process.env.LOG_LEVEL ?? "info") as LogLevel;
const LEVEL_ORDER: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

function shouldLog(level: LogLevel): boolean {
  return LEVEL_ORDER[level] >= LEVEL_ORDER[LOG_LEVEL];
}

function formatEntry(entry: LogEntry): string {
  if (process.env.NODE_ENV === "production") {
    return JSON.stringify(entry);
  }
  const ctx = entry.context ? ` ${JSON.stringify(entry.context)}` : "";
  const ids = [entry.requestId, entry.correlationId].filter(Boolean).join("/");
  const prefix = ids ? `[${ids}] ` : "";
  return `${entry.timestamp} ${entry.level.toUpperCase()} ${prefix}${entry.message}${ctx}`;
}

function write(level: LogLevel, message: string, context?: Record<string, unknown>) {
  if (!shouldLog(level)) return;
  const entry: LogEntry = {
    level,
    message,
    timestamp: new Date().toISOString(),
    requestId: requestContext.requestId,
    correlationId: requestContext.correlationId,
    context,
  };
  const line = formatEntry(entry);
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

/** Async-local style context for request/correlation IDs */
export const requestContext: { requestId?: string; correlationId?: string } = {};

export const logger = {
  debug: (message: string, context?: Record<string, unknown>) => write("debug", message, context),
  info: (message: string, context?: Record<string, unknown>) => write("info", message, context),
  warn: (message: string, context?: Record<string, unknown>) => write("warn", message, context),
  error: (message: string, context?: Record<string, unknown>) => write("error", message, context),
};

export function auditLog(action: string, actor?: string, context?: Record<string, unknown>) {
  write("info", `AUDIT: ${action}`, { audit: true, actor, ...context });
}

export function withRequestContext<T>(
  ids: { requestId?: string; correlationId?: string },
  fn: () => T,
): T {
  const prev = { ...requestContext };
  if (ids.requestId) requestContext.requestId = ids.requestId;
  if (ids.correlationId) requestContext.correlationId = ids.correlationId;
  try {
    return fn();
  } finally {
    requestContext.requestId = prev.requestId;
    requestContext.correlationId = prev.correlationId;
  }
}
