/** Redis client abstraction — uses in-memory fallback when REDIS_URL is unset */
export { getCacheProvider, RedisCacheProvider } from "@/infrastructure/cache/provider";
