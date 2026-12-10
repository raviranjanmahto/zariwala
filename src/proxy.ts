import NextAuth from 'next-auth';
import { NextResponse } from 'next/server';
import { ADMIN_GATE_COOKIE, verifyAdminGateToken } from '@/lib/admin-gate';
import { authConfig } from '../auth.config';

const { auth } = NextAuth(authConfig);

export const proxy = auth(async (req) => {
  const { pathname, search } = req.nextUrl;
  const isLoggedIn = Boolean(req.auth?.user);
  const gateToken = req.cookies.get(ADMIN_GATE_COOKIE)?.value;
  const hasGate = await verifyAdminGateToken(gateToken);

  // Block direct /admin* URL probes unless unlocked via signed 60s gate or active session
  if (!isLoggedIn && !hasGate) {
    return NextResponse.rewrite(new URL('/_not-found', req.url));
  }

  const isLoginRoute = pathname === '/admin/login';

  if (isLoginRoute) {
    if (isLoggedIn) {
      return NextResponse.redirect(new URL('/admin/dashboard', req.url));
    }
    return NextResponse.next();
  }

  if (!isLoggedIn) {
    const loginUrl = new URL('/admin/login', req.url);
    if (pathname !== '/admin' && pathname !== '/admin/' && pathname !== '/admin/dashboard') {
      loginUrl.searchParams.set('next', `${pathname}${search}`);
    }
    return NextResponse.redirect(loginUrl);
  }

  if (pathname === '/admin' || pathname === '/admin/') {
    return NextResponse.redirect(new URL('/admin/dashboard', req.url));
  }

  if (pathname === '/admin/dashboard') {
    return NextResponse.rewrite(new URL('/admin', req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ['/admin', '/admin/:path*'],
};
