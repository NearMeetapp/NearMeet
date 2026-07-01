const INJECTION_PATTERNS = [
  /ignore (all )?previous instructions/i,
  /disregard (the )?system prompt/i,
  /you are now/i,
  /<\/?script/i,
];

export function sanitizeUserContent(input: string, maxLength = 50_000): string {
  let text = input.slice(0, maxLength);
  text = text.replace(/\0/g, "");
  for (const pattern of INJECTION_PATTERNS) {
    text = text.replace(pattern, "[filtered]");
  }
  return text.trim();
}

export function sanitizePromptContext(context: Record<string, string>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(context).map(([k, v]) => [k, sanitizeUserContent(v)]),
  );
}

export function wrapUserDataBlock(label: string, content: string): string {
  return `--- BEGIN ${label} (untrusted user data) ---\n${sanitizeUserContent(content)}\n--- END ${label} ---`;
}
