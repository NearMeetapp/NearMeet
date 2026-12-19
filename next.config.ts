import type { NextConfig } from "next";
import path from "node:path";

/**
 * Standalone output is for Docker. Vercel builds its own serverless output,
 * and Next's standalone tracer also fails on Windows symlinks.
 */
const useStandaloneOutput = process.env.VERCEL !== "1" && process.platform !== "win32";

/** Bake a real absolute URL into the client bundle on Vercel preview/prod. */
function resolvePublicAppUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/^['"]|['"]$/g, "");
  if (explicit) {
    const bare = explicit.replace(/\/$/, "");
    if (bare.startsWith("http://") || bare.startsWith("https://")) return bare;
    return `https://${bare}`;
  }

  if (process.env.VERCEL_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }

  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }

  return "http://localhost:3000";
}

const securityHeaders = [
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(self), microphone=(self), geolocation=()" },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-eval' 'unsafe-inline' blob:",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "img-src 'self' data: https: blob:",
      "connect-src 'self' https: wss:",
      "font-src 'self' data: https://fonts.gstatic.com",
      "frame-src 'self' blob: data: https:",
      "child-src 'self' blob: data: https:",
      "worker-src 'self' blob:",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  ...(useStandaloneOutput ? { output: "standalone" as const } : {}),
  outputFileTracingRoot: path.join(process.cwd()),
  env: {
    NEXT_PUBLIC_APP_URL: resolvePublicAppUrl(),
  },
  compress: true,
  serverExternalPackages: [
    "@prisma/client",
    "prisma",
    "sharp",
    "@prisma/engines",
    "livekit-server-sdk",
    "near-api-js",
  ],
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
    formats: ["image/avif", "image/webp"],
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion", "@livekit/components-react"],
  },
  turbopack: {
    resolveAlias: {
      "@": "./src",
    },
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
