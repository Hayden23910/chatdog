const buckets = new Map();
const MAX_KEYS_PER_BUCKET = 2000;

export function checkRateLimit(bucketName, key, limit, windowMs) {
  const now = Date.now();
  let store = buckets.get(bucketName);
  if (!store) {
    store = new Map();
    buckets.set(bucketName, store);
  }

  if (store.size > MAX_KEYS_PER_BUCKET) {
    for (const [k, entry] of store.entries()) {
      if (entry.resetAt <= now) store.delete(k);
    }
    if (store.size > MAX_KEYS_PER_BUCKET) {
      const oldestKey = store.keys().next().value;
      if (oldestKey !== undefined) store.delete(oldestKey);
    }
  }

  const existing = store.get(key);
  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, retryAfterSeconds: 0 };
  }

  if (existing.count >= limit) {
    const retryAfterSeconds = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  existing.count += 1;
  return { allowed: true, remaining: limit - existing.count, retryAfterSeconds: 0 };
}

export function resetRateLimitsForTests() {
  buckets.clear();
}
