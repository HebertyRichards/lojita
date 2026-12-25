import { Redis } from "ioredis";
import type { z } from "zod";
import { getServerEnv } from "@/lib/env";

let _client: Redis | null = null;

function getClient(): Redis | null {
  const { REDIS_ENABLED, REDIS_URL } = getServerEnv();
  if (REDIS_ENABLED !== "true" || !REDIS_URL) return null;
  if (!_client) {
    _client = new Redis(REDIS_URL);
  }
  return _client;
}

export async function getCached<Schema extends z.ZodType>(
  key: string,
  schema: Schema
): Promise<z.infer<Schema> | null> {
  const client = getClient();
  if (!client) return null;
  try {
    const raw = await client.get(key);
    if (!raw) return null;
    return schema.parse(JSON.parse(raw));
  } catch {
    return null;
  }
}

export async function setCached<T>(
  key: string,
  value: T,
  ttlSeconds = 3600
): Promise<void> {
  const client = getClient();
  if (!client) return;
  try {
    await client.set(key, JSON.stringify(value), "EX", ttlSeconds);
  } catch {
  }
}

export async function deleteCached(key: string): Promise<void> {
  const client = getClient();
  if (!client) return;
  try {
    await client.del(key);
  } catch {
  }
}

export const CACHE_KEYS = {
  featuredProducts: "fe:products:featured",
  productsList: (params: string) => `fe:products:list:${params}`,
  productDetail: (slug: string) => `fe:products:detail:${slug}`,
  categories: "fe:categories",
} as const;
