type AttemptBucket = {
  attempts: number;
  resetAt: number;
};

const buckets = new Map<string, AttemptBucket>();

export function checkCutomInviteRateLimit(key: string, maximum: number, windowMs: number) {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { attempts: 1, resetAt: now + windowMs });
    if (buckets.size > 10_000) {
      for (const [storedKey, value] of buckets) {
        if (value.resetAt <= now) buckets.delete(storedKey);
      }
    }
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (bucket.attempts >= maximum) {
    return { allowed: false, retryAfterSeconds: Math.ceil((bucket.resetAt - now) / 1000) };
  }

  bucket.attempts += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

export function clearCutomInviteRateLimit(key: string) {
  buckets.delete(key);
}
