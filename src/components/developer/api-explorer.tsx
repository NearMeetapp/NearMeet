"use client";

import { OPENAPI_SPEC } from "@/platform/openapi/spec";

export function ApiExplorer() {
  const paths = Object.keys(OPENAPI_SPEC.paths);

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        NearMeet Platform API v1 — authenticate with Bearer token (API key or OAuth access token).
      </p>
      <ul className="space-y-2">
        {paths.map((path) => (
          <li key={path} className="rounded-lg border border-border/40 px-3 py-2 font-mono text-sm">
            GET /api/v1{path}
          </li>
        ))}
        <li className="rounded-lg border border-border/40 px-3 py-2 font-mono text-sm">
          POST /api/v1/graphql
        </li>
        <li className="rounded-lg border border-border/40 px-3 py-2 font-mono text-sm">
          GET /api/v1/openapi
        </li>
      </ul>
    </div>
  );
}

export function SwaggerUiPlaceholder() {
  return (
    <div className="rounded-xl border border-dashed border-border/60 p-8 text-center text-sm text-muted-foreground">
      Interactive Swagger UI — load spec from <code>/api/v1/openapi</code>
    </div>
  );
}

export function GraphqlPlaygroundPlaceholder() {
  return (
    <div className="rounded-xl border border-dashed border-border/60 p-8 text-center text-sm text-muted-foreground">
      GraphQL Playground — POST queries to <code>/api/v1/graphql</code>
    </div>
  );
}
