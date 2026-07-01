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

export function nonceHexToBuffer(nonceHex: string): Buffer {
  const buffer = Buffer.from(nonceHex, "hex");
  if (buffer.length !== 32) {
    throw new Error("Invalid nonce length — expected 32 bytes");
  }
  return buffer;
}
