import { normalizeMeetingCode } from "@/utils/meeting-code";

export function getAppBaseUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL ?? "https://nearmeet.app";
}

export function buildMeetingUrl(code: string): string {
  return `${getAppBaseUrl()}/meeting/${normalizeMeetingCode(code)}`;
}

export function buildPersonalMeetingUrl(walletAddress: string): string {
  return `${getAppBaseUrl()}/l/${walletAddress}`;
}

export function buildVanityMeetingUrl(slug: string): string {
  return `${getAppBaseUrl()}/meet/${slug}`;
}

export function buildInviteUrl(token: string): string {
  return `${getAppBaseUrl()}/join-meeting?invite=${token}`;
}

export function buildQrCodeUrl(data: string, size = 256): string {
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(data)}`;
}
