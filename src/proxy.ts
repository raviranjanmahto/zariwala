import NextAuth from 'next-auth';
import { NextResponse } from 'next/server';
import { authConfig } from '../auth.config';

const { auth } = NextAuth(authConfig);

export const proxy = auth((req) => {
  const { pathname, search } = req.nextUrl;
  const isLoggedIn = Boolean(req.auth?.user);
  const hasGate = req.cookies.get('zariwala_admin_gate')?.value === '1';

  // Block direct /admin* URL probes unless unlocked via 7-tap / shortcut or active session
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
