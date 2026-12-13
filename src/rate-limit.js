const buckets = new Map();
const activeConcurrency = new Map();
const MAX_KEYS_PER_BUCKET = 2000;
const EVICT_TARGET_SIZE = Math.floor(MAX_KEYS_PER_BUCKET * 0.9);

export function checkRateLimit(bucketName, key, limit, windowMs) {
  const now = Date.now();
  let store = buckets.get(bucketName);
  if (!store) {
    store = new Map();
    buckets.set(bucketName, store);
  }

  if (store.size >= MAX_KEYS_PER_BUCKET && !store.has(key)) {
    for (const [k, entry] of store.entries()) {
      if (entry.resetAt <= now) store.delete(k);
    }
    if (store.size >= MAX_KEYS_PER_BUCKET) {
      for (const k of store.keys()) {
        store.delete(k);
        if (store.size <= EVICT_TARGET_SIZE) break;
      }
    }
  }

  const existing = store.get(key);
  if (!existing || existing.resetAt <= now) {
    // Re-insert so active keys move to the tail of Map iteration order
    store.delete(key);
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, retryAfterSeconds: 0 };
  }

  if (existing.count >= limit) {
    const retryAfterSeconds = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  existing.count += 1;
  store.delete(key);
  store.set(key, existing);
  return { allowed: true, remaining: limit - existing.count, retryAfterSeconds: 0 };
}

export function acquireConcurrencySlot(bucketName, key, maxConcurrent) {
  let store = activeConcurrency.get(bucketName);
  if (!store) {
    store = new Map();
    activeConcurrency.set(bucketName, store);
  }
  const current = store.get(key) || 0;
  if (current >= maxConcurrent) {
    return false;
  }
  if (store.size >= MAX_KEYS_PER_BUCKET && !store.has(key)) {
    for (const [k, v] of store.entries()) {
      if (v <= 0) store.delete(k);
    }
  }
  store.set(key, current + 1);
  return true;
}

export function releaseConcurrencySlot(bucketName, key) {
  const store = activeConcurrency.get(bucketName);
  if (!store) return;
  const current = store.get(key) || 0;
  if (current <= 1) {
    store.delete(key);
  } else {
    store.set(key, current - 1);
  }
}

export function resetRateLimitsForTests() {
  buckets.clear();
  activeConcurrency.clear();
}
