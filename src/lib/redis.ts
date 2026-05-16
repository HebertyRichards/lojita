import { Redis } from "ioredis";

const REDIS_ENABLED = process.env.REDIS_ENABLED === "true";

let _client: Redis | null = null;

function getClient(): Redis | null {
  if (!REDIS_ENABLED) return null;
  if (!_client) {
    const url = process.env.REDIS_URL;
    if (!url) return null;
    _client = new Redis(url);
  }
  return _client;
}

export async function getCached<T>(key: string): Promise<T | null> {
  const client = getClient();
  if (!client) return null;
  try {
    const raw = await client.get(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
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
    // redis failure não bloqueia o fluxo
  }
}

export async function deleteCached(key: string): Promise<void> {
  const client = getClient();
  if (!client) return;
  try {
    await client.del(key);
  } catch {
    // silent
  }
}

export const CACHE_KEYS = {
  featuredProducts: "fe:products:featured",
  productsList: (params: string) => `fe:products:list:${params}`,
  productDetail: (slug: string) => `fe:products:detail:${slug}`,
  categories: "fe:categories",
} as const;
