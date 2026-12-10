import { NextResponse } from 'next/server';

const isHttps =
  Boolean(process.env.APP_URL?.startsWith('https://')) || process.env.VERCEL === '1';

export async function POST(request: Request) {
  if (request.headers.get('x-zariwala-gate') !== '1') {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  const response = NextResponse.json({ unlocked: true });
  response.cookies.set('zariwala_admin_gate', '1', {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    path: '/',
    maxAge: 60,
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ unlocked: false });
  response.cookies.set('zariwala_admin_gate', '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    path: '/',
    maxAge: 0,
  });
  return response;
}
