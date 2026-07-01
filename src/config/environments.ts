export type DeployEnvironment = "local" | "development" | "staging" | "production";

export function getDeployEnvironment(): DeployEnvironment {
  const env = process.env.DEPLOY_ENV ?? process.env.VERCEL_ENV ?? process.env.NODE_ENV;
  if (env === "production") return "production";
  if (env === "preview" || env === "staging") return "staging";
  if (env === "development") return "development";
  return "local";
}

export const environmentConfig = {
  local: {
    label: "Local",
    requireHttps: false,
    strictCookies: false,
  },
  development: {
    label: "Development",
    requireHttps: false,
    strictCookies: false,
  },
  staging: {
    label: "Staging",
    requireHttps: true,
    strictCookies: true,
  },
  production: {
    label: "Production",
    requireHttps: true,
    strictCookies: true,
  },
} as const;
