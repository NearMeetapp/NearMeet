import { getAppBaseUrl } from "@/utils/app-url";

export const siteConfig = {
  name: "NearMeet",
  description:
    "Professional video meetings with AI intelligence and optional on-chain verification. HD video, wallet sign-in, and tamper-evident meeting records.",
  url: getAppBaseUrl(),
  ogImage: "/brand/logo.png",
  logo: {
    mark: "/brand/icon-dark.svg",
    markLight: "/brand/icon.svg",
    lockup: "/brand/logo.svg",
    lockupDark: "/brand/logo-dark.svg",
    png: {
      mark: "/brand/icon.png",
      markDark: "/brand/icon-dark.png",
      lockup: "/brand/logo.png",
      lockupDark: "/brand/logo-dark.png",
    },
  },
  links: {
    twitter: "https://twitter.com/nearmeet",
    github: "https://github.com/nearmeet",
    near: "https://near.org",
  },
  creator: "NearMeet Team",
} as const;

export type SiteConfig = typeof siteConfig;
