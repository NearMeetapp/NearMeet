# Branding

Per-organization branding via `OrganizationBranding`.

## Fields

- Logo URL, favicon URL
- Primary and accent colors
- Email header image
- Custom theme JSON
- White label flag

## API

| Method | Endpoint |
|--------|----------|
| GET | `/api/branding?organizationId=` |
| PATCH | `/api/branding?organizationId=` |

## Custom Domains

`CustomDomain` model supports `meet.company.com` with verification flow placeholder (`DomainVerificationStatus`).

## Service

`src/services/branding.service.ts`
