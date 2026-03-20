type RateLimitBucket = {
  count: number;
  resetAt: number;
};

declare global {
  var __secureSightRateLimitStore: Map<string, RateLimitBucket> | undefined;
  var __secureSightRateLimitCleanupAt: number | undefined;
}

const CLEANUP_INTERVAL_MS = 60_000;
const MAX_BUCKETS = 5_000;
const rateLimitStore =
  globalThis.__secureSightRateLimitStore ??
  (globalThis.__secureSightRateLimitStore = new Map());

function cleanupRateLimitStore(now: number) {
  if (
    globalThis.__secureSightRateLimitCleanupAt &&
    globalThis.__secureSightRateLimitCleanupAt > now
  ) {
    return;
  }

  globalThis.__secureSightRateLimitCleanupAt = now + CLEANUP_INTERVAL_MS;

  for (const [key, bucket] of rateLimitStore.entries()) {
    if (bucket.resetAt <= now) {
      rateLimitStore.delete(key);
    }
  }

  if (rateLimitStore.size <= MAX_BUCKETS) {
    return;
  }

  const overflow = rateLimitStore.size - MAX_BUCKETS;
  const oldestBuckets = [...rateLimitStore.entries()]
    .sort((left, right) => left[1].resetAt - right[1].resetAt)
    .slice(0, overflow);

  oldestBuckets.forEach(([key]) => {
    rateLimitStore.delete(key);
  });
}

export function consumeRateLimit(
  key: string,
  limit: number,
  windowMs: number,
) {
  const now = Date.now();
  cleanupRateLimitStore(now);

  const existingBucket = rateLimitStore.get(key);

  if (!existingBucket || existingBucket.resetAt <= now) {
    const freshBucket = {
      count: 1,
      resetAt: now + windowMs,
    };

    rateLimitStore.set(key, freshBucket);

    return {
      success: true,
      retryAfterMs: 0,
      remaining: Math.max(limit - 1, 0),
      resetAt: freshBucket.resetAt,
    };
  }

  if (existingBucket.count >= limit) {
    return {
      success: false,
      retryAfterMs: existingBucket.resetAt - now,
      remaining: 0,
      resetAt: existingBucket.resetAt,
    };
  }

  const updatedBucket = {
    ...existingBucket,
    count: existingBucket.count + 1,
  };

  rateLimitStore.set(key, updatedBucket);

  return {
    success: true,
    retryAfterMs: 0,
    remaining: Math.max(limit - updatedBucket.count, 0),
    resetAt: updatedBucket.resetAt,
  };
}
