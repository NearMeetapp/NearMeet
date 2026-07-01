export const OPENAPI_SPEC = {
  openapi: "3.1.0",
  info: {
    title: "NearMeet Platform API",
    version: "1.0.0",
    description: "Public REST API for NearMeet platform integrations",
  },
  servers: [{ url: "/api/v1", description: "Version 1" }],
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "API Key or OAuth Token" },
    },
    schemas: {
      Organization: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          name: { type: "string" },
          slug: { type: "string" },
        },
      },
      Meeting: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          code: { type: "string" },
          name: { type: "string" },
          status: { type: "string" },
        },
      },
      Error: {
        type: "object",
        properties: { error: { type: "string" } },
      },
    },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    "/organizations": {
      get: {
        summary: "List organizations",
        tags: ["Organizations"],
        responses: { "200": { description: "OK" } },
      },
    },
    "/meetings": {
      get: {
        summary: "List meetings",
        tags: ["Meetings"],
        parameters: [{ name: "organizationId", in: "query", schema: { type: "string" } }],
        responses: { "200": { description: "OK" } },
      },
    },
    "/workspaces": {
      get: { summary: "List workspaces", tags: ["Workspaces"], responses: { "200": { description: "OK" } } },
    },
    "/projects": {
      get: { summary: "List projects", tags: ["Projects"], responses: { "200": { description: "OK" } } },
    },
    "/analytics": {
      get: { summary: "Organization analytics", tags: ["Analytics"], responses: { "200": { description: "OK" } } },
    },
    "/webhooks": {
      get: { summary: "List webhooks", tags: ["Webhooks"], responses: { "200": { description: "OK" } } },
      post: { summary: "Create webhook", tags: ["Webhooks"], responses: { "201": { description: "Created" } } },
    },
  },
  tags: [
    { name: "Organizations" },
    { name: "Meetings" },
    { name: "Workspaces" },
    { name: "Projects" },
    { name: "Analytics" },
    { name: "Webhooks" },
    { name: "AI" },
    { name: "Copilot" },
  ],
} as const;
