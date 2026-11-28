import { AppError } from '../lib/AppError.js';

// A small in-memory fixed-window limiter for the learning project.
// For multiple server instances, use a shared store such as Redis.
const buckets = new Map();
let lastCleanup = Date.now();

export function createRateLimiter({ limit, windowMs, keyPrefix }) {
  return (request, _response, next) => {
    const identity = request.user?._id?.toString() || request.ip;
    const key = `${keyPrefix}:${identity}`;
    const now = Date.now();
    let bucket = buckets.get(key);

    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + windowMs };
      buckets.set(key, bucket);
    }

    bucket.count += 1;
    if (now - lastCleanup > windowMs) {
      for (const [bucketKey, value] of buckets) {
        if (value.resetAt <= now) buckets.delete(bucketKey);
      }
      lastCleanup = now;
    }

    if (bucket.count > limit) {
      const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
      return next(new AppError(429, `Too many requests. Try again in ${retryAfter} seconds.`));
    }

    request.rateLimit = { remaining: Math.max(0, limit - bucket.count), resetAt: bucket.resetAt };
    next();
  };
}

export const apiRateLimit = createRateLimiter({ limit: 120, windowMs: 60_000, keyPrefix: 'api' });
export const aiRateLimit = createRateLimiter({
  limit: Number(process.env.AI_DAILY_LIMIT) || 20,
  windowMs: 24 * 60 * 60 * 1000,
  keyPrefix: 'ai-daily',
});
