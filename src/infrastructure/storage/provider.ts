import type { StorageProviderType } from "@/types/infrastructure.types";

export interface PutObjectInput {
  key: string;
  body: Buffer | Uint8Array | string;
  contentType?: string;
  metadata?: Record<string, string>;
}

export interface SignedUrlOptions {
  expiresInSec?: number;
  method?: "GET" | "PUT";
}

export interface StorageProvider {
  readonly provider: StorageProviderType;
  put(input: PutObjectInput): Promise<{ key: string; etag: string; sizeBytes: number }>;
  get(key: string): Promise<Buffer | null>;
  delete(key: string): Promise<void>;
  getSignedUrl(key: string, options?: SignedUrlOptions): Promise<string>;
  list(prefix?: string): Promise<Array<{ key: string; sizeBytes: number }>>;
}

export class LocalStorageProvider implements StorageProvider {
  readonly provider: StorageProviderType = "LOCAL";
  private objects = new Map<string, { body: Buffer; contentType?: string; etag: string }>();

  async put(input: PutObjectInput) {
    const body = typeof input.body === "string" ? Buffer.from(input.body) : Buffer.from(input.body);
    const etag = crypto.randomUUID();
    this.objects.set(input.key, { body, contentType: input.contentType, etag });
    return { key: input.key, etag, sizeBytes: body.length };
  }

  async get(key: string) {
    return this.objects.get(key)?.body ?? null;
  }

  async delete(key: string) {
    this.objects.delete(key);
  }

  async getSignedUrl(key: string, options?: SignedUrlOptions) {
    const exp = Math.floor(Date.now() / 1000) + (options?.expiresInSec ?? 3600);
    return `/api/platform/storage/signed?key=${encodeURIComponent(key)}&exp=${exp}`;
  }

  async list(prefix?: string) {
    return [...this.objects.entries()]
      .filter(([k]) => !prefix || k.startsWith(prefix))
      .map(([key, v]) => ({ key, sizeBytes: v.body.length }));
  }
}

export class S3StorageProvider extends LocalStorageProvider {
  override readonly provider: StorageProviderType = "AWS_S3";
}

export class R2StorageProvider extends LocalStorageProvider {
  override readonly provider: StorageProviderType = "CLOUDFLARE_R2";
}

export function createStorageProvider(type?: StorageProviderType): StorageProvider {
  switch (type ?? (process.env.STORAGE_PROVIDER as StorageProviderType) ?? "LOCAL") {
    case "AWS_S3":
      return new S3StorageProvider();
    case "CLOUDFLARE_R2":
      return new R2StorageProvider();
    default:
      return new LocalStorageProvider();
  }
}
