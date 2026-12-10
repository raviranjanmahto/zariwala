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

const ORDER_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ORDERS_PER_WINDOW = 10;
const orderStore = new Map<string, number[]>();

export function checkOrderRateLimit(ip: string): boolean {
  const now = Date.now();
  const recent = (orderStore.get(ip) ?? []).filter((ts) => now - ts < ORDER_WINDOW_MS);
  if (recent.length >= MAX_ORDERS_PER_WINDOW) {
    orderStore.set(ip, recent);
    return false;
  }
  recent.push(now);
  orderStore.set(ip, recent);
  return true;
}
