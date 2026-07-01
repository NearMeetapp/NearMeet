import packageJson from "../../package.json";

export const appVersion = {
  name: packageJson.name,
  get version() {
    return process.env.APP_VERSION ?? packageJson.version;
  },
  get commit() {
    return process.env.GIT_COMMIT ?? process.env.VERCEL_GIT_COMMIT_SHA ?? "unknown";
  },
  get buildTime() {
    return process.env.BUILD_TIME ?? null;
  },
  get nodeEnv() {
    return process.env.NODE_ENV ?? "development";
  },
};

export function getVersionPayload() {
  return {
    service: "nearmeet",
    name: appVersion.name,
    version: appVersion.version,
    commit: appVersion.commit,
    buildTime: appVersion.buildTime,
    nodeEnv: appVersion.nodeEnv,
    timestamp: new Date().toISOString(),
  };
}
