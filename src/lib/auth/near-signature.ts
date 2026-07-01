import "server-only";

import { verifySignature } from "@near-wallet-selector/core";

import type { VerifyNearSignatureInput } from "./message";

export type { VerifyNearSignatureInput } from "./message";
export { buildAuthMessage, getAuthRecipient, nonceHexToBuffer } from "./message";

export function verifyNearSignature(input: VerifyNearSignatureInput): boolean {
  const { signature, publicKey, message, nonce, recipient, callbackUrl } = input;

  return verifySignature({
    publicKey,
    signature,
    message,
    nonce,
    recipient,
    callbackUrl,
  });
}
