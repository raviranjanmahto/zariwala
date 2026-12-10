import type { NextAuthConfig } from 'next-auth';

const isHttpsDeployment =
  Boolean(process.env.APP_URL?.startsWith('https://')) ||
  process.env.VERCEL === '1';

export const authConfig: NextAuthConfig = {
  session: {
    strategy: 'jwt',
    maxAge: 60 * 60 * 12, // 12 hours
  },
  useSecureCookies: isHttpsDeployment,
  ...(isHttpsDeployment
    ? {
        cookies: {
          sessionToken: {
            name: '__Secure-authjs.session-token',
            options: {
              httpOnly: true,
              sameSite: 'none',
              path: '/',
              secure: true,
            },
          },
          csrfToken: {
            name: '__Host-authjs.csrf-token',
            options: {
              httpOnly: true,
              sameSite: 'none',
              path: '/',
              secure: true,
            },
          },
          callbackUrl: {
            name: '__Secure-authjs.callback-url',
            options: {
              sameSite: 'none',
              path: '/',
              secure: true,
            },
          },
        },
      }
    : {}),
  pages: {
    signIn: '/admin/login',
  },
  providers: [],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = Boolean(auth?.user);
      const isAdminRoute = nextUrl.pathname.startsWith('/admin');
      const isLoginRoute = nextUrl.pathname === '/admin/login';

      if (isAdminRoute && !isLoginRoute && !isLoggedIn) {
        const loginUrl = new URL('/admin/login', nextUrl);
        if (nextUrl.pathname !== '/admin') {
          loginUrl.searchParams.set('next', `${nextUrl.pathname}${nextUrl.search}`);
        }
        return Response.redirect(loginUrl);
      }

      if (isLoginRoute && isLoggedIn) {
        return Response.redirect(new URL('/admin', nextUrl));
      }

      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = 'admin';
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id ?? '');
      }
      return session;
    },
  },
};
