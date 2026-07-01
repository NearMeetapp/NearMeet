# Billing Architecture

NearMeet Step 19 implements an **abstract billing layer** without Stripe, Razorpay, or any payment gateway integration. All payment records use `provider: "manual"` until a gateway adapter is added.

## Core Models

| Model | Purpose |
|-------|---------|
| `Invoice` / `InvoiceItem` | Line-item invoices per organization |
| `Payment` | Payment attempts and completions (manual provider) |
| `PaymentMethod` | Stored payment method placeholders |
| `BillingAddress` | Tax and billing address |
| `Coupon` / `Discount` / `PromoCode` | Promotional pricing |
| `Trial` | Time-limited plan trials |
| `AuditBilling` | Billing mutation audit trail |

## Services

- **`billing.service.ts`** — overview, quota sync from plan, audit logging
- **`invoice.service.ts`** — list and draft invoice creation
- **`revenue.service.ts`** — platform MRR and revenue aggregates

## Organization Billing UI

`/dashboard/billing` — subscription center, usage, invoices, seat manager.

## API

```
GET  /api/billing?organizationId=&view=usage|invoices
GET  /api/subscriptions?organizationId=
POST /api/subscriptions  { action: "cancel"|upgrade, planSlug, organizationId }
```

## Payment Flow (Architecture)

1. Subscription upgrade/downgrade updates `OrganizationSubscription` and syncs quotas.
2. Invoices are generated as drafts via `invoiceService.createDraft()`.
3. Payments are recorded with `PaymentStatus` transitions (no external webhook).
4. Refunds are represented as `PaymentStatus.REFUNDED` placeholders.

## Taxes & Credits

Extend `InvoiceItem` metadata and `Discount` records. No tax engine is wired; `BillingAddress.taxId` supports future VAT/GST calculation.

## Security

- `BILLING_MANAGE` permission required for org billing APIs
- All mutations logged to `AuditBilling`
