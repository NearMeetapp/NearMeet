# AI Security

## Prompt Sanitization

`src/lib/ai/utils/sanitize.ts`:

- Truncates input to 50K characters
- Filters common injection patterns
- Wraps user content in labeled untrusted blocks

## Schema Validation

All structured AI outputs validated with Zod schemas before persistence:

- `summaryOutputSchema`
- `actionItemsOutputSchema`
- `insightsOutputSchema`

OpenAI structured outputs use `strict: true` JSON schema.

## Access Control

- `assertMeetingAIAccess()` verifies user is creator, host, or participant
- Respects meeting metadata `allowAiSummary` flag
- Rate limiting per user

## Usage Tracking

Every operation logged to `AIUsageLog` with tokens, cost, and metadata for audit.

## What Is NOT Stored

- Raw OpenAI API keys (server env only)
- Full prompt content in logs (metadata only)

## Injection Mitigation

User transcript content is never concatenated directly into system prompts without sanitization and block wrapping.
