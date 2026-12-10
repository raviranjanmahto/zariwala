import type { Metadata, Viewport } from 'next';
import {
  Cormorant_Garamond,
  DM_Sans,
  Noto_Sans_Devanagari,
  Noto_Sans_Gujarati,
  Playfair_Display,
  Plus_Jakarta_Sans,
  Poppins,
} from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages, getTranslations } from 'next-intl/server';
import { shopConfig } from '@/config/shop.config';
import { AppProviders } from '@/components/providers/AppProviders';
import { OfflineIndicator } from '@/components/pwa/PWAControls';
import { getEffectiveShopSettings } from '@/lib/settings';
import { buildThemeStylesheet, getThemeById } from '@/themes';
import './globals.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-playfair',
  display: 'swap',
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-devanagari',
  display: 'swap',
});

const notoGujarati = Noto_Sans_Gujarati({
  subsets: ['gujarati'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-gujarati',
  display: 'swap',
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export const viewport: Viewport = {
  themeColor: '#6B1222',
  width: 'device-width',
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const [tMeta, settings] = await Promise.all([
    getTranslations('meta'),
    getEffectiveShopSettings(),
  ]);

  const homeTitle = tMeta('homeTitle', { shopName: settings.shopName });
  const homeDescription = tMeta('homeDescription');

  return {
    metadataBase: new URL(appUrl),
    title: {
      default: homeTitle,
      template: `%s | ${settings.shopName}`,
    },
    description: homeDescription,
    openGraph: {
      type: 'website',
      siteName: settings.shopName,
      title: homeTitle,
      description: homeDescription,
      images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: settings.shopName }],
    },
    twitter: {
      card: 'summary_large_image',
      title: homeTitle,
      description: homeDescription,
    },
    appleWebApp: {
      capable: true,
      statusBarStyle: 'default',
      title: shopConfig.shortName,
    },
    icons: {
      icon: '/icon.svg',
      apple: '/apple-touch-icon.png',
    },
  };
}

export const dynamic = 'force-dynamic';

const THEME_CSS = buildThemeStylesheet();

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [locale, messages, settings] = await Promise.all([
    getLocale(),
    getMessages(),
    getEffectiveShopSettings(),
  ]);

  const activeThemeDef = getThemeById(settings.activeTheme);
  const initialDarkClass = activeThemeDef.defaultColorMode === 'dark' ? 'dark' : '';

  const prePaintScript = `(function(){try{var d=document.documentElement;var allow=${settings.allowCustomerThemeSwitch ? 'true' : 'false'};var valid=['royal-maroon-gold','ivory-minimal','midnight-luxe','emerald-heritage','rose-blush','saffron-festive','ocean-navy','monochrome-editorial'];var t=d.getAttribute('data-theme')||'${settings.activeTheme}';var qs=location.pathname==='/design-system'?new URLSearchParams(location.search):null;var qt=qs&&qs.get('theme');var qm=qs&&qs.get('mode');if(qt&&valid.indexOf(qt)!==-1){t=qt;d.setAttribute('data-theme',t);}else if(allow){var st=localStorage.getItem('surat_shop_theme_override');if(st&&valid.indexOf(st)!==-1){t=st;d.setAttribute('data-theme',t);}}var m=(qm==='light'||qm==='dark')?qm:(localStorage.getItem('surat_shop_color_mode')||'system');var sysDark=window.matchMedia('(prefers-color-scheme: dark)').matches;var isDark=m==='dark'||(m==='system'&&(t==='midnight-luxe'||sysDark));d.classList.toggle('dark',isDark);}catch(e){}})();`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ClothingStore',
    name: settings.shopName,
    description: settings.description,
    telephone: settings.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: settings.address,
      addressLocality: settings.city,
      addressRegion: settings.state,
      addressCountry: 'IN',
    },
    url: appUrl,
  };

  return (
    <html
      lang={locale}
      data-theme={settings.activeTheme}
      data-scroll-behavior="smooth"
      className={`${initialDarkClass} ${playfair.variable} ${cormorant.variable} ${poppins.variable} ${jakarta.variable} ${dmSans.variable} ${notoDevanagari.variable} ${notoGujarati.variable}`.trim()}
      suppressHydrationWarning
    >
      <head>
        <style id="surat-theme-tokens" dangerouslySetInnerHTML={{ __html: THEME_CSS }} />
        <script dangerouslySetInnerHTML={{ __html: prePaintScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="bg-background text-foreground antialiased">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <AppProviders
            initialTheme={settings.activeTheme}
            allowCustomerThemeSwitch={settings.allowCustomerThemeSwitch}
          >
            {children}
            <OfflineIndicator />
          </AppProviders>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
