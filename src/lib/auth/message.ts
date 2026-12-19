export interface VerifyNearSignatureInput {
  walletAddress: string;
  signature: string;
  publicKey: string;
  message: string;
  nonce: Buffer;
  recipient: string;
  callbackUrl?: string;
}

export function buildAuthMessage(
  nonce: string,
  domain: string,
  issuedAt: number = Date.now(),
): string {
  return [
    "Sign this message to authenticate with NearMeet.",
    "",
    `Nonce: ${nonce}`,
    `Domain: ${domain}`,
    `Timestamp: ${issuedAt}`,
  ].join("\n");
}

export function getAuthRecipient(appUrl: string): string {
  try {
    return new URL(appUrl).hostname;
  } catch {
    return appUrl.replace(/^https?:\/\//, "").split("/")[0] ?? "localhost";
  }
}

/** Read the domain that was actually signed, so verification matches the nonce. */
export function getDomainFromAuthMessage(message: string): string | null {
  const match = message.match(/^Domain:\s*(.+)$/m);
  const domain = match?.[1]?.trim();
  return domain || null;
}

function normalizeHost(host: string | null | undefined): string | null {
  if (!host) return null;
  const trimmed = host.split(",")[0]?.trim().toLowerCase();
  if (!trimmed) return null;
  return trimmed.replace(/:\d+$/, "");
}

/**
 * Prefer the host the browser is actually using.
 * Vercel preview/production URLs must be allowed before nearmeet.live is attached.
 */
export function resolveAuthRecipient(appUrl: string, requestHost?: string | null): string {
  const configured = getAuthRecipient(appUrl);
  const host = normalizeHost(requestHost);
  if (!host) return configured;

  const allowed =
    host === configured ||
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "nearmeet.live" ||
    host === "www.nearmeet.live" ||
    host.endsWith(".vercel.app");

  return allowed ? host : configured;
}

export function nonceHexToBuffer(nonceHex: string): Buffer {
  const buffer = Buffer.from(nonceHex, "hex");
  if (buffer.length !== 32) {
    throw new Error("Invalid nonce length — expected 32 bytes");
  }
  return buffer;
}
