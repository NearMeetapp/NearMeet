export const siteConfig = {
  name: "NearMeet",
  description:
    "Professional video meetings with AI intelligence and optional on-chain verification. HD video, wallet sign-in, and tamper-evident meeting records.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  ogImage: "/images/og-image.png",
  links: {
    twitter: "https://twitter.com/nearmeet",
    github: "https://github.com/nearmeet",
    near: "https://near.org",
  },
  creator: "NearMeet Team",
} as const;

export type SiteConfig = typeof siteConfig;
