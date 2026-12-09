import { auth } from '@/auth';

export function isSameOriginMutation(request: Request): boolean {
  const method = request.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return true;
  }

  const origin = request.headers.get('origin');
  if (!origin) {
    return true;
  }

  const hostHeader =
    request.headers.get('x-forwarded-host') || request.headers.get('host');
  if (!hostHeader) {
    return false;
  }

  const allowedHosts = hostHeader
    .split(',')
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);

  try {
    const originHost = new URL(origin).host.toLowerCase();
    return allowedHosts.includes(originHost);
  } catch {
    return false;
  }
}

export async function requireAdminSession(request: Request) {
  if (!isSameOriginMutation(request)) {
    return { session: null, forbidden: true as const };
  }
  const session = await auth();
  if (!session?.user) {
    return { session: null, forbidden: false as const };
  }
  return { session, forbidden: false as const };
}
