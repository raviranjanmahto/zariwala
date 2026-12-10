'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowUpRight,
  Clock,
  Grid2x2,
  Home,
  MapPin,
  MessageCircle,
  Palette,
  Phone,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { shopConfig, type LocaleCode } from '@/config/shop.config';
import { Header } from '@/components/layout/Header';
import { Container } from '@/components/layout/primitives';
import { useCart } from '@/components/providers/CartProvider';
import { useTheme } from '@/components/providers/ThemeProvider';
import { PWAInstallButton } from '@/components/pwa/PWAControls';
import { Button } from '@/components/ui/Button';
import { DropdownSelect } from '@/components/ui/DropdownSelect';
import { Modal } from '@/components/ui/Modal';
import { LOCALE_OPTIONS, switchAppLocale } from '@/i18n/locale-client';
import type { EffectiveShopSettings } from '@/lib/settings';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import { THEME_LIST, type ThemeId } from '@/themes';

export function StoreShell({
  settings,
  hideFooter = false,
  hideMobileNav = false,
  children,
}: {
  settings: EffectiveShopSettings;
  hideFooter?: boolean;
  hideMobileNav?: boolean;
  children: React.ReactNode;
}) {
  const tNav = useTranslations('nav');
  const tAnnouncement = useTranslations('announcement');
  const tBrand = useTranslations('brand');
  const tCat = useTranslations('categories');
  const tCommon = useTranslations('common');
  const tFooter = useTranslations('footer');
  const tHome = useTranslations('home');
  const locale = useLocale() as LocaleCode;
  const pathname = usePathname();
  const router = useRouter();

  const { totalItems } = useCart();
  const { themeId, allowCustomerThemeSwitch, setThemeId } = useTheme();

  const [searchOpen, setSearchOpen] = useState(false);
  const [bannerVisible, setBannerVisible] = useState(true);
  const [switchingLocale, setSwitchingLocale] = useState(false);
  const [mapConfirmOpen, setMapConfirmOpen] = useState(false);
  const secretTapRef = useRef<{ count: number; timer: number | null }>({
    count: 0,
    timer: null,
  });

  const openSecretAdmin = async () => {
    try {
      await fetch('/api/admin-gate', {
        method: 'POST',
        headers: { 'x-zariwala-gate': '1' },
      });
    } catch {
      // Ignore network errors
    }
    router.push('/admin/dashboard');
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === 'a') {
        event.preventDefault();
        void openSecretAdmin();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [router]);

  const handleSecretAdminTap = () => {
    const state = secretTapRef.current;
    state.count += 1;
    if (state.timer) {
      window.clearTimeout(state.timer);
    }
    if (state.count >= 7) {
      state.count = 0;
      state.timer = null;
      void openSecretAdmin();
      return;
    }
    state.timer = window.setTimeout(() => {
      state.count = 0;
      state.timer = null;
    }, 2000);
  };

  const directWhatsAppUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    tBrand('whatsappCatalogInquiry', { shopName: settings.shopName })
  );

  const handleLocaleChange = async (nextLocale: LocaleCode) => {
    if (nextLocale === locale || switchingLocale) return;
    setSwitchingLocale(true);
    try {
      const ok = await switchAppLocale(nextLocale);
      if (ok) {
        React.startTransition(() => {
          router.refresh();
        });
      }
    } finally {
      setSwitchingLocale(false);
    }
  };

  return (
    <div className={`min-h-dvh flex flex-col bg-background text-foreground ${hideMobileNav ? '' : 'pb-16 md:pb-0'}`}>
      {/* Thin Single-Line Announcement Bar (Marquee on Narrow Screens + Close Button) */}
      <div
        aria-hidden={!bannerVisible}
        className={
          bannerVisible
            ? 'relative bg-primary text-primary-foreground h-8 flex items-center overflow-hidden'
            : 'hidden'
        }
      >
        <div className="flex-1 min-w-0 overflow-hidden">
          <div className="announcement-track items-center">
            <div className="px-4 flex items-center gap-4 whitespace-nowrap">
              <p className="type-announcement whitespace-nowrap">{tAnnouncement('barText')}</p>
              <a
                href={directWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 type-announcement underline underline-offset-4 hover:opacity-80 transition-opacity whitespace-nowrap shrink-0"
              >
                <span>{tAnnouncement('cta')}</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
            <div
              className="announcement-marquee-dup px-4 flex items-center gap-4 whitespace-nowrap"
              aria-hidden="true"
            >
              <p className="type-announcement whitespace-nowrap">{tAnnouncement('barText')}</p>
              <span className="inline-flex items-center gap-1 type-announcement underline underline-offset-4 whitespace-nowrap shrink-0">
                <span>{tAnnouncement('cta')}</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setBannerVisible(false)}
          aria-label={tCommon('dismissNotification')}
          className="h-8 w-8 shrink-0 inline-flex items-center justify-center bg-primary text-primary-foreground/85 hover:text-primary-foreground transition-colors cursor-pointer"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <Header
        mode="store"
        settings={settings}
        searchOpen={searchOpen}
        onToggleSearch={() => setSearchOpen((prev) => !prev)}
        onCloseSearch={() => setSearchOpen(false)}
      />

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Rich Theme-Adaptive Boutique Footer */}
      {!hideFooter ? (
      <footer className="bg-surface-alt text-foreground border-t border-border">
        <Container>
          <div className="py-12 md:py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-8">
            {/* Column 1: Brand House, Timings, GSTIN */}
            <div className="lg:col-span-4 flex flex-col gap-4">
              <div>
                <p className="type-eyebrow text-accent mb-1.5">
                  SURAT · EST. {settings.establishedYear}
                </p>
                <h2 className="font-heading text-2xl font-medium text-foreground tracking-tight">
                  {settings.shopName}
                </h2>
                <p className="mt-2 text-sm text-muted max-w-sm">
                  {tBrand('tagline')}
                </p>
              </div>

              <div className="pt-3 border-t border-border flex flex-col gap-1.5 text-xs text-muted">
                <p className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                  <span>
                    {tFooter('timingsLabel')}: {tBrand('businessHours')}
                  </span>
                </p>
                <p className="tabular-nums">
                  {tHome('gstLabel')}: {settings.gstNumber}
                </p>
              </div>

              <div className="pt-1">
                <PWAInstallButton />
              </div>
            </div>

            {/* Column 2: Collections & Explore Links */}
            <div className="lg:col-span-2 flex flex-col gap-3">
              <h3 className="type-eyebrow text-accent">{tFooter('quickLinks')}</h3>
              <ul className="flex flex-col gap-2 text-sm">
                {shopConfig.categories.slice(0, 6).map((cat) => (
                  <li key={cat.slug}>
                    <Link
                      href={`/catalog?category=${encodeURIComponent(cat.slug)}`}
                      className="text-muted hover:text-primary transition-colors"
                    >
                      {tCat.has(`${cat.slug}.name`) ? tCat(`${cat.slug}.name`) : cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Surat Showroom Address, Map Link, WhatsApp & Phone */}
            <div className="lg:col-span-3 flex flex-col gap-3">
              <h3 className="type-eyebrow text-accent">{tFooter('visitUs')}</h3>
              <p className="text-sm text-muted leading-relaxed">{settings.address}</p>

              <div className="flex flex-col gap-2 text-sm">
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-2 text-foreground hover:text-primary transition-colors tabular-nums"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                  <span>{settings.phone}</span>
                </a>

                <button
                  type="button"
                  onClick={() => setMapConfirmOpen(true)}
                  className="inline-flex items-center gap-2 text-foreground hover:text-primary underline underline-offset-4 transition-colors cursor-pointer self-start"
                >
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                  <span>{tFooter('viewMap')}</span>
                </button>

                <a
                  href={directWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 h-9 px-3.5 bg-primary text-primary-foreground border border-primary hover:opacity-92 rounded-theme-btn inline-flex items-center justify-center gap-2 text-xs uppercase tracking-wider font-medium transition-opacity self-start"
                >
                  <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{tFooter('whatsappOrder')}</span>
                </a>
              </div>
            </div>

            {/* Column 4: Language & 8-Theme Switcher */}
            <div className="lg:col-span-3 min-w-0 flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <span className="type-eyebrow text-accent">{tCommon('language')}</span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {LOCALE_OPTIONS.filter((opt) =>
                    (shopConfig.languages as readonly string[]).includes(opt.code)
                  ).map((opt) => (
                    <button
                      key={opt.code}
                      type="button"
                      disabled={switchingLocale}
                      onClick={() => handleLocaleChange(opt.code)}
                      aria-pressed={locale === opt.code}
                      className={`h-9 px-3 text-xs font-medium rounded-theme-sm border transition-colors cursor-pointer ${locale === opt.code
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-surface text-foreground border-border hover:border-primary'
                        }`}
                    >
                      {opt.nativeLabel}
                    </button>
                  ))}
                </div>
              </div>

              {allowCustomerThemeSwitch ? (
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="customer-theme-select"
                    className="type-eyebrow text-accent flex items-center gap-1.5"
                  >
                    <Palette className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{tCommon('themeLabel')}</span>
                  </label>
                  <DropdownSelect
                    id="customer-theme-select"
                    placement="top"
                    value={themeId}
                    onChange={(nextTheme) => setThemeId(nextTheme as ThemeId, true)}
                    options={THEME_LIST.map((theme) => ({
                      value: theme.id,
                      label: theme.name,
                    }))}
                  />
                </div>
              ) : null}
            </div>
          </div>

          <div className="py-5 border-t border-border flex items-center justify-between gap-3 text-xs text-muted">
            <p onClick={handleSecretAdminTap} className="select-none cursor-default">
              © {new Date().getFullYear()} {settings.shopName}. {tFooter('rights')}
            </p>
          </div>
        </Container>
      </footer>
      ) : null}

      {/* Mobile Bottom Navigation Bar */}
      {!hideMobileNav ? (
      <nav
        aria-label={tNav('mobileNav')}
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-surface/95 backdrop-blur-sm border-t border-border grid grid-cols-4"
      >
        <Link
          href="/"
          className={`flex flex-col items-center justify-center gap-0.5 text-xs font-medium ${pathname === '/' ? 'text-primary' : 'text-muted'
            }`}
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          <span className="truncate max-w-full px-1">{tNav('home')}</span>
        </Link>
        <Link
          href="/catalog"
          className={`flex flex-col items-center justify-center gap-0.5 text-xs font-medium ${pathname.startsWith('/catalog') ? 'text-primary' : 'text-muted'
            }`}
        >
          <Grid2x2 className="h-4 w-4" aria-hidden="true" />
          <span className="truncate max-w-full px-1">{tNav('catalog')}</span>
        </Link>
        <button
          type="button"
          onClick={() => {
            setSearchOpen(true);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex flex-col items-center justify-center gap-0.5 text-xs font-medium text-muted cursor-pointer"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          <span className="truncate max-w-full px-1">{tNav('search')}</span>
        </button>
        <Link
          href="/cart"
          className={`flex flex-col items-center justify-center gap-0.5 text-xs font-medium ${pathname === '/cart' ? 'text-primary' : 'text-muted'
            }`}
        >
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          <span className="truncate max-w-full px-1 tabular-nums">
            {tNav('cart')} ({totalItems})
          </span>
        </Link>
      </nav>
      ) : null}

      {/* External Google Maps Confirmation Modal (Native Bottom Sheet on Mobile) */}
      <Modal
        open={mapConfirmOpen}
        onClose={() => setMapConfirmOpen(false)}
        title={tFooter('viewMap')}
        description="You are leaving this website to open Google Maps directions."
        size="sm"
        mobileSheet
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setMapConfirmOpen(false)}>
              {tCommon('dismissNotification')}
            </Button>
            <a
              href={settings.googleMapsLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMapConfirmOpen(false)}
            >
              <Button variant="primary" size="sm">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{tFooter('viewMap')}</span>
              </Button>
            </a>
          </>
        }
      >
        <p className="text-sm text-muted">{settings.address}</p>
      </Modal>
    </div>
  );
}
