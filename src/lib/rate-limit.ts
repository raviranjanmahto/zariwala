interface RateLimitEntry {
  attempts: number[];
  blockedUntil?: number;
}

const store = new Map<string, RateLimitEntry>();

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS = 5;

export function checkLoginRateLimit(key: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const entry = store.get(key);

  if (!entry) {
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (entry.blockedUntil && entry.blockedUntil > now) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((entry.blockedUntil - now) / 1000),
    };
  }

  const recent = entry.attempts.filter((ts) => now - ts < WINDOW_MS);
  entry.attempts = recent;

  if (recent.length >= MAX_ATTEMPTS) {
    entry.blockedUntil = now + WINDOW_MS;
    store.set(key, entry);
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(WINDOW_MS / 1000),
    };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordFailedLoginAttempt(key: string): void {
  const now = Date.now();
  const entry = store.get(key) ?? { attempts: [] };
  entry.attempts = entry.attempts.filter((ts) => now - ts < WINDOW_MS);
  entry.attempts.push(now);
  if (entry.attempts.length >= MAX_ATTEMPTS) {
    entry.blockedUntil = now + WINDOW_MS;
  }
  store.set(key, entry);
}

export function clearLoginRateLimit(key: string): void {
  store.delete(key);
}
