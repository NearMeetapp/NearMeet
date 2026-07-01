export const featureFlags = {
  smartContract: process.env.NEXT_PUBLIC_ENABLE_SMART_CONTRACT === "true",
  backgroundBlur: process.env.NEXT_PUBLIC_ENABLE_BACKGROUND_BLUR === "true",
  recording: process.env.NEXT_PUBLIC_ENABLE_RECORDING !== "false",
  waitingRoom: process.env.NEXT_PUBLIC_ENABLE_WAITING_ROOM !== "false",
  emailInvites: process.env.NEXT_PUBLIC_ENABLE_EMAIL_INVITES !== "false",
} as const;

export type FeatureFlags = typeof featureFlags;
