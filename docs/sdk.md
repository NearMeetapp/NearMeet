# NearMeet SDK

TypeScript/JavaScript client at `src/platform/sdk/client.ts`.

## Usage

```typescript
import { createNearMeetClient } from "@/platform/sdk/client";

const client = createNearMeetClient({
  baseUrl: "https://app.nearmeet.app",
  apiKey: process.env.NEARMEET_API_KEY!,
});

const orgs = await client.organizations();
const meetings = await client.meetings(orgId);
```

## Features

- Typed responses
- Automatic retry (configurable)
- Timeout handling
- Pagination-ready architecture

## Package

Planned npm package: `@nearmeet/sdk`
