/** Shared by the Node auth API and Edge middleware so both verify the same token. */

const DEV_JWT_SECRET = "dev-secret-key-minimum-32-characters-long";

function stripWrappingQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

export function getJwtSecret(): string {
  const raw = process.env.JWT_SECRET;
  if (!raw) return DEV_JWT_SECRET;
  const secret = stripWrappingQuotes(raw);
  return secret.length >= 32 ? secret : DEV_JWT_SECRET;
}
