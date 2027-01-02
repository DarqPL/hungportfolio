import Redis from "ioredis";
import type { StatusResponse } from "@/lib/health";

export type StatusCacheDriver = "upstash" | "redis" | "memory";

export type CachedStatusSnapshot = {
  data: StatusResponse;
  storedAt: number;
};

const CACHE_KEY = "hungportfolio:status:v2";
const CACHE_TTL_SECONDS = 60 * 60;
const MEMORY_TTL_MS = CACHE_TTL_SECONDS * 1000;
const CACHE_OP_TIMEOUT_MS = 800;
const PRIMARY_RETRY_MS = 15_000;

// If the shared cache errors out, skip it briefly instead of paying the
// timeout on every request; the in-memory mirror keeps serving in the meantime.
let primaryUnavailableUntil = 0;

function primaryAvailable() {
  return Date.now() >= primaryUnavailableUntil;
}

function markPrimarySuccess() {
  primaryUnavailableUntil = 0;
}

function markPrimaryFailure() {
  primaryUnavailableUntil = Date.now() + PRIMARY_RETRY_MS;
}

type MemoryEntry = {
  value: string;
  expiresAt: number;
};

const globalCache = globalThis as typeof globalThis & {
  __hungPortfolioStatusCache?: Map<string, MemoryEntry>;
  __hungPortfolioRedis?: { url: string; client: Redis };
};

const memoryStore = (globalCache.__hungPortfolioStatusCache ??= new Map<string, MemoryEntry>());

type UpstashConfig = {
  url: string;
  token: string;
};

function getUpstashConfig(): UpstashConfig | null {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ""), token };
}

function getRedisUrl(): string | null {
  return process.env.REDIS_URL || process.env.KV_URL || null;
}

export function getStatusCacheDriver(): StatusCacheDriver {
  if (getUpstashConfig()) return "upstash";
  if (getRedisUrl()) return "redis";
  return "memory";
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Cache operation timed out")), timeoutMs);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

async function cancelBody(response: Response) {
  try {
    await response.body?.cancel();
  } catch {
    // The body is already closed or unreadable.
  }
}

function parseSnapshot(value: unknown): CachedStatusSnapshot | null {
  if (typeof value !== "string") return null;
  try {
    const parsed = JSON.parse(value) as Partial<CachedStatusSnapshot> | null;
    if (!parsed || typeof parsed.storedAt !== "number" || !parsed.data) return null;
    if (typeof parsed.data !== "object" || !Array.isArray(parsed.data.projects)) return null;
    return parsed as CachedStatusSnapshot;
  } catch {
    return null;
  }
}

function readMemory(): CachedStatusSnapshot | null {
  const entry = memoryStore.get(CACHE_KEY);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    memoryStore.delete(CACHE_KEY);
    return null;
  }
  return parseSnapshot(entry.value);
}

function writeMemory(serialized: string) {
  memoryStore.set(CACHE_KEY, { value: serialized, expiresAt: Date.now() + MEMORY_TTL_MS });
}

async function upstashCommand(
  config: UpstashConfig,
  command: Array<string | number>,
): Promise<unknown> {
  const request = fetch(config.url, {
    method: "POST",
    headers: {
      authorization: `Bearer ${config.token}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
    signal: AbortSignal.timeout(CACHE_OP_TIMEOUT_MS),
  });
  const response = await withTimeout(request, CACHE_OP_TIMEOUT_MS + 200);

  if (!response.ok) {
    await cancelBody(response);
    throw new Error(`Upstash HTTP ${response.status}`);
  }

  const payload = (await response.json()) as { result?: unknown; error?: unknown };
  if (payload.error) throw new Error(String(payload.error));
  return payload.result;
}

function getRedisClient(url: string): Redis {
  if (globalCache.__hungPortfolioRedis?.url === url) {
    return globalCache.__hungPortfolioRedis.client;
  }

  const client = new Redis(url, {
    lazyConnect: true,
    connectTimeout: CACHE_OP_TIMEOUT_MS,
    commandTimeout: CACHE_OP_TIMEOUT_MS,
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
    // Give up quickly and let the next cache call try again; never keep an
    // idle reconnect loop alive inside a serverless function.
    retryStrategy: (times) => (times > 3 ? null : Math.min(times * 250, 1_000)),
  });
  client.on("error", () => {
    // Redis is an optional cache; failures are handled per operation.
  });

  globalCache.__hungPortfolioRedis = { url, client };
  return client;
}

async function ensureRedisConnected(client: Redis): Promise<void> {
  if (client.status === "ready") return;
  if (client.status === "wait" || client.status === "end") {
    await withTimeout(client.connect(), CACHE_OP_TIMEOUT_MS);
    return;
  }

  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error("Redis connection timed out"));
    }, CACHE_OP_TIMEOUT_MS);
    const onReady = () => {
      cleanup();
      resolve();
    };
    const onEnd = () => {
      cleanup();
      reject(new Error("Redis connection closed"));
    };
    const cleanup = () => {
      clearTimeout(timer);
      client.off("ready", onReady);
      client.off("end", onEnd);
    };
    client.once("ready", onReady);
    client.once("end", onEnd);
  });
}

async function redisGet(url: string): Promise<CachedStatusSnapshot | null> {
  const client = getRedisClient(url);
  await ensureRedisConnected(client);
  const value = await withTimeout(client.get(CACHE_KEY), CACHE_OP_TIMEOUT_MS);
  return parseSnapshot(value);
}

async function redisSet(url: string, serialized: string): Promise<void> {
  const client = getRedisClient(url);
  await ensureRedisConnected(client);
  await withTimeout(
    client.set(CACHE_KEY, serialized, "EX", CACHE_TTL_SECONDS),
    CACHE_OP_TIMEOUT_MS,
  );
}

export async function readStatusSnapshot(): Promise<CachedStatusSnapshot | null> {
  const driver = getStatusCacheDriver();

  if (driver !== "memory" && primaryAvailable()) {
    if (driver === "upstash") {
      const config = getUpstashConfig();
      if (config) {
        try {
          const result = await upstashCommand(config, ["GET", CACHE_KEY]);
          markPrimarySuccess();
          const snapshot = parseSnapshot(result);
          if (snapshot) return snapshot;
        } catch {
          markPrimaryFailure();
          // Fall through to the in-memory mirror.
        }
      }
    } else {
      const url = getRedisUrl();
      if (url) {
        try {
          const snapshot = await redisGet(url);
          markPrimarySuccess();
          if (snapshot) return snapshot;
        } catch {
          markPrimaryFailure();
          // Fall through to the in-memory mirror.
        }
      }
    }
  }

  return readMemory();
}

export async function writeStatusSnapshot(snapshot: CachedStatusSnapshot): Promise<void> {
  const serialized = JSON.stringify(snapshot);
  writeMemory(serialized);

  const driver = getStatusCacheDriver();
  if (driver === "memory" || !primaryAvailable()) return;

  try {
    if (driver === "upstash") {
      const config = getUpstashConfig();
      if (config) {
        await upstashCommand(config, ["SET", CACHE_KEY, serialized, "EX", CACHE_TTL_SECONDS]);
        markPrimarySuccess();
      }
    } else {
      const url = getRedisUrl();
      if (url) {
        await redisSet(url, serialized);
        markPrimarySuccess();
      }
    }
  } catch {
    markPrimaryFailure();
    // Cache writes are best-effort; the in-memory mirror already holds the snapshot.
  }
}
