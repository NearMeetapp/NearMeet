import "server-only";

import { createStorageProvider } from "@/infrastructure/storage/provider";
import { prisma } from "@/lib/db";
import type { StorageProviderType } from "@/types/infrastructure.types";

const provider = createStorageProvider();

export const storageService = {
  get provider() {
    return provider.provider;
  },

  async ensureBucket(name: string, providerType: StorageProviderType = "LOCAL") {
    return prisma.storageBucket.upsert({
      where: { name },
      update: {},
      create: { name, provider: providerType },
    });
  },

  async put(bucketName: string, key: string, body: Buffer | string, contentType?: string) {
    const bucket = await this.ensureBucket(bucketName);
    const result = await provider.put({ key, body, contentType });
    await prisma.storageObject.upsert({
      where: { bucketId_key: { bucketId: bucket.id, key } },
      update: { sizeBytes: result.sizeBytes, etag: result.etag, contentType },
      create: {
        bucketId: bucket.id,
        key,
        sizeBytes: result.sizeBytes,
        etag: result.etag,
        contentType,
      },
    });
    return result;
  },

  async get(key: string) {
    return provider.get(key);
  },

  async getSignedUrl(key: string, expiresInSec = 3600) {
    return provider.getSignedUrl(key, { expiresInSec });
  },

  async list(bucketName: string, prefix?: string) {
    const bucket = await prisma.storageBucket.findUnique({ where: { name: bucketName } });
    if (!bucket) return [];
    return prisma.storageObject.findMany({
      where: { bucketId: bucket.id, ...(prefix ? { key: { startsWith: prefix } } : {}) },
      take: 100,
    });
  },
};
