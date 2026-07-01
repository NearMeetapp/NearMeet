# Object Storage

Multi-provider storage abstraction in `src/infrastructure/storage/provider.ts`.

## Providers

| Provider | Class |
|----------|-------|
| Local (dev) | `LocalStorageProvider` |
| AWS S3 | `S3StorageProvider` |
| Cloudflare R2 | `R2StorageProvider` |

Configure via `STORAGE_PROVIDER` env var.

## Operations

```typescript
await storageService.put("nearmeet-default", "recordings/meeting-1.mp4", buffer, "video/mp4");
const url = await storageService.getSignedUrl("recordings/meeting-1.mp4");
```

## Features

- Multipart-ready `put()` interface
- Signed URLs with expiry
- Encryption flag on buckets
- Versioning support via `StorageObject.versionId`
- Lifecycle policies via `StorageBucket.lifecycleJson`

## Database

- `StorageBucket` — bucket registry
- `StorageObject` — object metadata

## API

```
GET /api/platform/storage?bucket=nearmeet-default
```
