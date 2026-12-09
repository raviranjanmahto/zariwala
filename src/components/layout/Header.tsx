'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Check,
  ChevronDown,
  Globe,
  Menu,
  Moon,
  Search,
  ShoppingBag,
  Sun,
  X,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { shopConfig, type LocaleCode } from '@/config/shop.config';
import { Container } from '@/components/layout/primitives';
import { useCart } from '@/components/providers/CartProvider';
import { useTheme } from '@/components/providers/ThemeProvider';
import { LOCALE_OPTIONS, switchAppLocale } from '@/i18n/locale-client';
import type { EffectiveShopSettings } from '@/lib/settings';
import type { SerializedProduct } from '@/lib/types';
import { formatINR } from '@/lib/whatsapp';

export type HeaderMode = 'store' | 'admin' | 'auth';

export interface HeaderProps {
  mode: HeaderMode;
  settings: EffectiveShopSettings;
  searchOpen?: boolean;
  onToggleSearch?: () => void;
  onCloseSearch?: () => void;
  onOpenAdminMenu?: () => void;
}

const UNIFORM_CONTROL_CLASS =
  'h-9 inline-flex items-center justify-center rounded-theme-sm transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer';

export function Header({
  mode,
  settings,
  searchOpen = false,
  onToggleSearch,
  onCloseSearch,
  onOpenAdminMenu,
}: HeaderProps) {
  const tNav = useTranslations('nav');
  const tCommon = useTranslations('common');
  const locale = useLocale() as LocaleCode;
  const pathname = usePathname();
  const router = useRouter();

  const { totalItems } = useCart();
  const { resolvedMode, toggleColorMode } = useTheme();

  const [langOpen, setLangOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [switchingLocale, setSwitchingLocale] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [liveResults, setLiveResults] = useState<SerializedProduct[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!searchOpen || q.length < 2) {
      setLiveResults([]);
      setSearching(false);
      return;
    }

    const controller = new AbortController();
    setSearching(true);
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(q)}&limit=5`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = await res.json();
        setLiveResults(Array.isArray(data.products) ? data.products.slice(0, 5) : []);
      } catch {
        // Ignore abort errors
      } finally {
        setSearching(false);
      }
    }, 220);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [searchOpen, searchQuery]);
  const langMenuRef = useRef<HTMLDivElement>(null);

  const enabledLocales = LOCALE_OPTIONS.filter((opt) =>
    (shopConfig.languages as readonly string[]).includes(opt.code)
  );
  const currentLocaleOption =
    enabledLocales.find((opt) => opt.code === locale) ?? enabledLocales[0];

  const shortBrandName =
    settings.shopName === shopConfig.shopName
      ? shopConfig.shortName
      : settings.shopName.split(' ').slice(0, 2).join(' ');

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!langOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(event.target as Node)) {
        setLangOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLangOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [langOpen]);

  const handleLocaleChange = async (nextLocale: LocaleCode) => {
    setLangOpen(false);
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

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    onCloseSearch?.();
    if (trimmed) {
      router.push(`/catalog?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push('/catalog');
    }
  };

  const navLinks = (
    <>
      <Link
        href="/catalog"
        className={`${UNIFORM_CONTROL_CLASS} px-2 lg:px-2.5 type-eyebrow hover:text-primary ${
          pathname.startsWith('/catalog') ? 'text-primary' : 'text-foreground'
        }`}
      >
        {tNav('catalog')}
      </Link>
      <Link
        href="/#collections"
        className={`${UNIFORM_CONTROL_CLASS} px-2 lg:px-2.5 type-eyebrow text-foreground hover:text-primary`}
      >
        {tNav('categories')}
      </Link>
      <Link
        href="/#our-story"
        className={`${UNIFORM_CONTROL_CLASS} px-2 lg:px-2.5 type-eyebrow text-foreground hover:text-primary`}
      >
        {tNav('story')}
      </Link>
      <Link
        href="/#showroom"
        className={`${UNIFORM_CONTROL_CLASS} px-2 lg:px-2.5 type-eyebrow text-foreground hover:text-primary`}
      >
        {tNav('contact')}
      </Link>
    </>
  );

  return (
    <div className="sticky top-0 z-40">
      <header className="h-14 md:h-16 box-border bg-surface/95 backdrop-blur-sm border-b border-border">
        <Container size={mode === 'admin' ? 'wide' : 'default'} className="h-full">
          {mode === 'store' && searchOpen ? (
            /* Same-Line Inline Search Bar */
            <form
              onSubmit={handleSearchSubmit}
              className="h-full flex items-center gap-2"
            >
              <Search className="h-4 w-4 text-muted shrink-0" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={tNav('searchPlaceholder')}
                autoFocus
                aria-label={tNav('searchPlaceholder')}
                className="h-9 flex-1 min-w-0 bg-transparent text-sm text-foreground placeholder:text-muted/70 focus:outline-none border-b border-border focus:border-primary transition-colors"
              />
              <button
                type="submit"
                className={`${UNIFORM_CONTROL_CLASS} px-3 bg-primary text-primary-foreground text-xs uppercase tracking-wider font-medium hover:opacity-90`}
              >
                {tNav('searchSubmit')}
              </button>
              <button
                type="button"
                onClick={onCloseSearch}
                aria-label={tNav('closeSearch')}
                className={`${UNIFORM_CONTROL_CLASS} w-9 text-foreground hover:bg-surface-alt hover:text-primary`}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          ) : (
            <div className="h-full flex items-center justify-between gap-2 md:gap-4 lg:grid lg:grid-cols-12">
              {/* Left Zone */}
              <div className="flex items-center gap-1 min-w-0 lg:col-span-4">
                {mode === 'admin' && onOpenAdminMenu ? (
                  <button
                    type="button"
                    onClick={onOpenAdminMenu}
                    aria-label={tNav('openAdminMenu')}
                    className={`lg:hidden w-9 text-foreground hover:bg-surface-alt ${UNIFORM_CONTROL_CLASS}`}
                  >
                    <Menu className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : null}

                {mode !== 'store' ? (
                  <>
                    <Link
                      href={mode === 'admin' ? '/admin' : '/'}
                      className="h-9 inline-flex items-center font-heading text-lg md:text-xl font-medium leading-none text-foreground tracking-tight whitespace-nowrap shrink-0"
                    >
                      <span className="sm:hidden">{shortBrandName}</span>
                      <span className="hidden sm:inline">{settings.shopName}</span>
                    </Link>
                    {mode === 'admin' ? (
                      <span className="hidden md:inline-flex h-9 items-center type-eyebrow text-muted border-l border-border pl-3 whitespace-nowrap">
                        {tNav('operations')}
                      </span>
                    ) : null}
                  </>
                ) : (
                  <>
                    {/* Mobile & Tablet Wordmark */}
                    <Link
                      href="/"
                      className="lg:hidden h-9 inline-flex items-center font-heading text-xl font-medium leading-none text-foreground tracking-tight whitespace-nowrap shrink-0"
                    >
                      {shortBrandName}
                    </Link>

                    {/* Desktop Left Nav */}
                    <nav
                      aria-label={tNav('primaryNav')}
                      className="hidden lg:flex items-center gap-0.5"
                    >
                      {navLinks}
                    </nav>
                  </>
                )}
              </div>

              {/* Center Zone: Tablet Nav (md) / Desktop Wordmark (lg) */}
              {mode === 'store' ? (
                <div className="hidden md:flex lg:col-span-4 items-center justify-center">
                  <nav
                    aria-label={tNav('primaryNav')}
                    className="flex lg:hidden items-center gap-0.5"
                  >
                    {navLinks}
                  </nav>
                  <Link
                    href="/"
                    className="hidden lg:inline-flex h-9 items-center justify-center font-heading text-2xl font-medium leading-none tracking-tight text-foreground hover:text-primary transition-colors duration-200 whitespace-nowrap"
                  >
                    {settings.shopName}
                  </Link>
                </div>
              ) : (
                <div className="hidden lg:block lg:col-span-4" />
              )}

              {/* Right Zone: Uniform h-9 Borderless Icon Controls */}
              <div className="flex items-center justify-end gap-1 shrink-0 lg:col-span-4">
                {mode === 'store' && onToggleSearch ? (
                  <button
                    type="button"
                    onClick={onToggleSearch}
                    aria-label={tNav('toggleSearch')}
                    aria-expanded={searchOpen}
                    className={`${UNIFORM_CONTROL_CLASS} w-9 text-foreground hover:bg-surface-alt hover:text-primary`}
                  >
                    <Search className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : null}

                {/* Language Switcher (md+ in header; in mobile drawer on < md) */}
                <div ref={langMenuRef} className="relative shrink-0 hidden md:block">
                  <button
                    type="button"
                    disabled={switchingLocale}
                    onClick={() => setLangOpen((prev) => !prev)}
                    aria-label={tNav('switchLanguage')}
                    aria-haspopup="menu"
                    aria-expanded={langOpen}
                    className={`${UNIFORM_CONTROL_CLASS} px-2 gap-1 text-foreground hover:bg-surface-alt hover:text-primary text-xs uppercase tracking-wider font-medium`}
                  >
                    <Globe className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                    <span>{currentLocaleOption?.shortLabel ?? 'EN'}</span>
                    <ChevronDown
                      className="h-3 w-3 shrink-0 text-muted hidden sm:inline"
                      aria-hidden="true"
                    />
                  </button>

                  {langOpen ? (
                    <div
                      role="menu"
                      aria-label={tNav('switchLanguage')}
                      className="absolute right-0 top-full mt-1.5 w-40 bg-surface border border-border rounded-theme-sm shadow-theme-elevated py-1 z-50"
                    >
                      {enabledLocales.map((opt) => {
                        const active = locale === opt.code;
                        return (
                          <button
                            key={opt.code}
                            type="button"
                            role="menuitemradio"
                            aria-checked={active}
                            disabled={switchingLocale}
                            onClick={() => {
                        setMobileMenuOpen(false);
                        handleLocaleChange(opt.code);
                      }}
                            className={`w-full min-h-10 px-3 py-1.5 text-left text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                              active
                                ? 'bg-surface-alt text-primary font-medium'
                                : 'text-foreground hover:bg-surface-alt'
                            }`}
                          >
                            <span>{opt.nativeLabel}</span>
                            {active ? (
                              <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                </div>

                {/* Admin-only Light / Dark Mode Toggle (Storefront mode uses burger/footer) */}
                {mode !== 'store' ? (
                  <button
                    type="button"
                    onClick={toggleColorMode}
                    aria-label={
                      resolvedMode === 'dark' ? tCommon('lightMode') : tCommon('darkMode')
                    }
                    className={`${UNIFORM_CONTROL_CLASS} w-9 text-foreground hover:bg-surface-alt hover:text-primary`}
                  >
                    {resolvedMode === 'dark' ? (
                      <Sun className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Moon className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                ) : null}

                {mode === 'store' ? (
                  <>
                    {/* Borderless Cart Icon with Top-Right Count Badge */}
                    <Link
                      href="/cart"
                      aria-label={`${tNav('cart')} (${totalItems})`}
                      className={`${UNIFORM_CONTROL_CLASS} relative w-9 text-foreground hover:bg-surface-alt hover:text-primary`}
                    >
                      <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {totalItems > 0 ? (
                        <span className="cart-count-badge bg-primary text-primary-foreground tabular-nums">
                          {totalItems}
                        </span>
                      ) : (
                        <span className="cart-count-badge bg-surface-alt text-foreground border border-border tabular-nums">
                          0
                        </span>
                      )}
                    </Link>

                    {/* Mobile Hamburger Menu Button (Far Right) */}
                    <button
                      type="button"
                      onClick={() => setMobileMenuOpen((prev) => !prev)}
                      aria-label={mobileMenuOpen ? tNav('closeAdminMenu') : tNav('primaryNav')}
                      aria-expanded={mobileMenuOpen}
                      className={`md:hidden w-9 text-foreground hover:bg-surface-alt hover:text-primary ${UNIFORM_CONTROL_CLASS}`}
                    >
                      {mobileMenuOpen ? (
                        <X className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Menu className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </>
                ) : null}
              </div>
            </div>
          )}
        </Container>
      </header>

      {/* Live Search Results Dropdown */}
      {mode === 'store' && searchOpen && searchQuery.trim().length >= 2 ? (
        <div className="absolute top-full inset-x-0 bg-surface border-b border-border shadow-theme-elevated z-40">
          <Container>
            <div className="py-3">
              {searching ? (
                <p className="text-xs text-muted py-2">Searching...</p>
              ) : liveResults.length === 0 ? (
                <p className="text-xs text-muted py-2">
                  No designs found for &ldquo;{searchQuery.trim()}&rdquo;
                </p>
              ) : (
                <div className="divide-y divide-border">
                  {liveResults.map((item) => (
                    <Link
                      key={item.id}
                      href={`/product/${item.slug}`}
                      onClick={() => {
                        onCloseSearch?.();
                        setSearchQuery('');
                      }}
                      className="py-2.5 flex items-center justify-between gap-3 hover:bg-surface-alt px-2 -mx-2 rounded-theme-sm transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {item.images[0]?.url ? (
                          <img
                            src={item.images[0].url}
                            alt={item.name}
                            className="h-12 w-9 object-cover rounded-theme-sm border border-border shrink-0 bg-surface-alt"
                          />
                        ) : null}
                        <div className="min-w-0">
                          <p className="type-eyebrow text-muted truncate tabular-nums">
                            {item.designNumber} · {item.fabric}
                          </p>
                          <p className="text-sm font-medium text-foreground truncate">
                            {item.name}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-foreground tabular-nums shrink-0">
                        {formatINR(item.retailPrice)}
                      </span>
                    </Link>
                  ))}
                  <div className="pt-2.5">
                    <Link
                      href={`/catalog?q=${encodeURIComponent(searchQuery.trim())}`}
                      onClick={() => onCloseSearch?.()}
                      className="type-eyebrow text-primary hover:underline underline-offset-4"
                    >
                      {tNav('searchSubmit')} &rarr;
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </Container>
        </div>
      ) : null}

      {/* Mobile Navigation Drawer (< md) */}
      {mode === 'store' && mobileMenuOpen ? (
        <nav
          aria-label={tNav('mobileNav')}
          className="md:hidden absolute top-full inset-x-0 bg-surface border-b border-border shadow-theme-elevated z-40"
        >
          <Container>
            <div className="py-2 flex flex-col divide-y divide-border">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className={`h-11 flex items-center justify-between type-eyebrow ${
                  pathname === '/' ? 'text-primary' : 'text-foreground'
                }`}
              >
                <span>{tNav('home')}</span>
              </Link>
              <Link
                href="/catalog"
                onClick={() => setMobileMenuOpen(false)}
                className={`h-11 flex items-center justify-between type-eyebrow ${
                  pathname.startsWith('/catalog') ? 'text-primary' : 'text-foreground'
                }`}
              >
                <span>{tNav('catalog')}</span>
              </Link>
              <Link
                href="/#collections"
                onClick={() => setMobileMenuOpen(false)}
                className="h-11 flex items-center justify-between type-eyebrow text-foreground"
              >
                <span>{tNav('categories')}</span>
              </Link>
              <Link
                href="/#our-story"
                onClick={() => setMobileMenuOpen(false)}
                className="h-11 flex items-center justify-between type-eyebrow text-foreground"
              >
                <span>{tNav('story')}</span>
              </Link>
              <Link
                href="/#showroom"
                onClick={() => setMobileMenuOpen(false)}
                className="h-11 flex items-center justify-between type-eyebrow text-foreground"
              >
                <span>{tNav('contact')}</span>
              </Link>
              <Link
                href="/cart"
                onClick={() => setMobileMenuOpen(false)}
                className="h-11 flex items-center justify-between type-eyebrow text-primary"
              >
                <span>{tNav('cart')}</span>
                <span className="tabular-nums">({totalItems})</span>
              </Link>
              <div className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                  {enabledLocales.map((opt) => (
                    <button
                      key={opt.code}
                      type="button"
                      disabled={switchingLocale}
                      onClick={() => {
                        setMobileMenuOpen(false);
                        handleLocaleChange(opt.code);
                      }}
                      aria-pressed={locale === opt.code}
                      className={`h-8 px-2.5 text-xs font-medium rounded-theme-sm border transition-colors cursor-pointer ${
                        locale === opt.code
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-surface text-foreground border-border'
                      }`}
                    >
                      {opt.shortLabel}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    toggleColorMode();
                    setMobileMenuOpen(false);
                  }}
                  aria-label={
                    resolvedMode === 'dark' ? tCommon('lightMode') : tCommon('darkMode')
                  }
                  className="h-8 px-2.5 inline-flex items-center gap-1.5 text-xs font-medium rounded-theme-sm border border-border bg-surface text-foreground cursor-pointer"
                >
                  {resolvedMode === 'dark' ? (
                    <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{resolvedMode === 'dark' ? 'Light' : 'Dark'}</span>
                </button>
              </div>
            </div>
          </Container>
        </nav>
      ) : null}
    </div>
  );
}
