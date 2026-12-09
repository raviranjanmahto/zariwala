import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { shopConfig } from '@/config/shop.config';
import { LOCALE_COOKIE_NAME } from '@/i18n/request';

const localeBodySchema = z.object({
  locale: z.enum(['en', 'hi', 'gu']),
});

function isHttpsRequest(request: Request): boolean {
  const forwardedProto = request.headers.get('x-forwarded-proto') ?? '';
  const origin = request.headers.get('origin') ?? '';
  const referer = request.headers.get('referer') ?? '';
  return (
    forwardedProto.split(',')[0]?.trim() === 'https' ||
    request.url.startsWith('https://') ||
    origin.startsWith('https://') ||
    referer.startsWith('https://')
  );
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = localeBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Unsupported locale' }, { status: 400 });
    }

    const locale = (shopConfig.languages as readonly string[]).includes(parsed.data.locale)
      ? parsed.data.locale
      : shopConfig.defaultLanguage;

    const secure = isHttpsRequest(request);
    const response = NextResponse.json({ ok: true, locale });

    response.cookies.set(LOCALE_COOKIE_NAME, locale, {
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
      httpOnly: false,
      sameSite: secure ? 'none' : 'lax',
      secure,
      ...(secure ? { partitioned: true } : {}),
    });

    revalidatePath('/', 'layout');
    return response;
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
