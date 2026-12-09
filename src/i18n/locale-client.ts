'use client';

import type { LocaleCode } from '@/config/shop.config';

export const LOCALE_OPTIONS: Array<{
  code: LocaleCode;
  shortLabel: string;
  nativeLabel: string;
}> = [
  { code: 'en', shortLabel: 'EN', nativeLabel: 'English' },
  { code: 'hi', shortLabel: 'हिं', nativeLabel: 'हिन्दी' },
  { code: 'gu', shortLabel: 'ગુજ', nativeLabel: 'ગુજરાતી' },
];

export async function switchAppLocale(nextLocale: LocaleCode): Promise<boolean> {
  try {
    const res = await fetch('/api/locale', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ locale: nextLocale }),
    });
    if (!res.ok) return false;

    if (typeof document !== 'undefined') {
      document.documentElement.lang = nextLocale;
    }
    return true;
  } catch {
    return false;
  }
}
