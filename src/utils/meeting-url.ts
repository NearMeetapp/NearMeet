import { getAppBaseUrl, rewriteUrlOrigin } from "@/utils/app-url";
import { normalizeMeetingCode } from "@/utils/meeting-code";

export { getAppBaseUrl } from "@/utils/app-url";

export function buildMeetingUrl(code: string, baseUrl?: string): string {
  return `${baseUrl ?? getAppBaseUrl()}/meeting/${normalizeMeetingCode(code)}`;
}

export function buildPersonalMeetingUrl(walletAddress: string, baseUrl?: string): string {
  return `${baseUrl ?? getAppBaseUrl()}/l/${walletAddress}`;
}

export function buildVanityMeetingUrl(slug: string, baseUrl?: string): string {
  return `${baseUrl ?? getAppBaseUrl()}/meet/${slug}`;
}

export function buildInviteUrl(token: string, baseUrl?: string): string {
  return `${baseUrl ?? getAppBaseUrl()}/join-meeting?invite=${token}`;
}

export function buildQrCodeUrl(data: string, size = 256): string {
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(data)}`;
}
