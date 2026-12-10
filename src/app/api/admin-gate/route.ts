import { NextResponse } from 'next/server';
import { ADMIN_GATE_COOKIE, createAdminGateToken } from '@/lib/admin-gate';

const isHttps =
  Boolean(process.env.APP_URL?.startsWith('https://')) || process.env.VERCEL === '1';

export async function POST(request: Request) {
  if (request.headers.get('x-zariwala-gate') !== '1') {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  const token = await createAdminGateToken(60_000);
  const response = NextResponse.json({ unlocked: true });
  response.cookies.set(ADMIN_GATE_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ unlocked: false });
  response.cookies.set(ADMIN_GATE_COOKIE, '0.invalid', {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
  return response;
}
