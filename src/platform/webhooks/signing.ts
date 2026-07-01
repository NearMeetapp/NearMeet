import "server-only";

import { createHmac } from "node:crypto";

export function signWebhookPayload(secret: string, payload: string, timestamp: number): string {
  const signed = `${timestamp}.${payload}`;
  return createHmac("sha256", secret).update(signed).digest("hex");
}

export function verifyWebhookSignature(
  secret: string,
  payload: string,
  signature: string,
  timestamp: number,
  toleranceSec = 300,
): boolean {
  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - timestamp) > toleranceSec) return false;
  const expected = signWebhookPayload(secret, payload, timestamp);
  return timingSafeEqual(expected, signature);
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}

export function buildWebhookHeaders(secret: string, payload: string) {
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = signWebhookPayload(secret, payload, timestamp);
  return {
    "Content-Type": "application/json",
    "X-NearMeet-Signature": signature,
    "X-NearMeet-Timestamp": String(timestamp),
  };
}
