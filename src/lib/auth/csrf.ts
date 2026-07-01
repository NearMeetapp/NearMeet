import { CSRF_COOKIE_NAME } from "./constants";

export function validateCsrfToken(
  cookieToken: string | undefined,
  headerToken: string | null,
): boolean {
  if (!cookieToken || !headerToken) return false;
  if (cookieToken.length !== headerToken.length) return false;

  let mismatch = 0;
  for (let i = 0; i < cookieToken.length; i++) {
    mismatch |= cookieToken.charCodeAt(i) ^ headerToken.charCodeAt(i);
  }
  return mismatch === 0;
}

export function getCsrfHeaderName(): string {
  return "x-csrf-token";
}

export { CSRF_COOKIE_NAME };
