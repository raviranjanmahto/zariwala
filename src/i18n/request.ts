import { cookies } from 'next/headers';
import { getRequestConfig } from 'next-intl/server';
import { shopConfig, type LocaleCode } from '@/config/shop.config';

export const LOCALE_COOKIE_NAME = 'NEXT_LOCALE';

export function isSupportedLocale(value: string | undefined): value is LocaleCode {
  return Boolean(value && (shopConfig.languages as readonly string[]).includes(value));
}

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const rawLocale = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
  const locale: LocaleCode = isSupportedLocale(rawLocale)
    ? rawLocale
    : shopConfig.defaultLanguage;

  const messages = (await import(`../../messages/${locale}.json`)).default;

  return {
    locale,
    messages,
  };
});
