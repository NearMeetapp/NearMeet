# Testing — NearMeet

## Structure

```
tests/
├── unit/           # Vitest unit tests
├── integration/    # API route integration tests
└── e2e/            # Playwright end-to-end tests
```

## Test Coverage Plan (Step 15)

### Unit Tests

- Meeting code generation/validation
- Date utilities
- Permission checks
- Zod schema validation

### Integration Tests

- Auth flow (nonce → verify → session)
- Meeting CRUD API
- LiveKit token generation
- Invitation sending

### E2E Tests (Playwright)

- Wallet connect flow
- Create and join meeting
- Dashboard navigation
- Meeting room controls

## Run Tests

```bash
npm run test          # Unit + integration
npm run test:e2e      # Playwright E2E
```

Implemented in **Step 15**.
