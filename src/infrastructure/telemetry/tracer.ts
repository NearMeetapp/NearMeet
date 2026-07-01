export interface SpanContext {
  traceId: string;
  spanId: string;
  parentSpanId?: string;
}

export interface Span {
  name: string;
  context: SpanContext;
  startTime: number;
  attributes: Record<string, string | number | boolean>;
  end(): void;
}

const spans: Span[] = [];

function generateId() {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 16);
}

export const tracer = {
  startSpan(name: string, parent?: SpanContext): Span {
    const context: SpanContext = {
      traceId: parent?.traceId ?? generateId(),
      spanId: generateId(),
      parentSpanId: parent?.spanId,
    };
    const span: Span = {
      name,
      context,
      startTime: Date.now(),
      attributes: {},
      end() {
        spans.push(span);
        if (spans.length > 1000) spans.shift();
      },
    };
    return span;
  },

  getRecentSpans(limit = 50) {
    return spans.slice(-limit).map((s) => ({
      name: s.name,
      traceId: s.context.traceId,
      spanId: s.context.spanId,
      durationMs: Date.now() - s.startTime,
      attributes: s.attributes,
    }));
  },

  instrument<T>(name: string, fn: () => T | Promise<T>): Promise<T> {
    const span = this.startSpan(name);
    const run = async () => {
      try {
        const result = await fn();
        return result;
      } finally {
        span.end();
      }
    };
    return run();
  },
};

export function initOpenTelemetry() {
  if (process.env.OTEL_ENABLED === "true") {
    // Hook point for OTLP exporter when configured
  }
}
