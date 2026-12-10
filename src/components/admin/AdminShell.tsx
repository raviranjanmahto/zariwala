'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import {
  Boxes,
  ClipboardList,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Package,
  Palette,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Header } from '@/components/layout/Header';
import { Container, Section } from '@/components/layout/primitives';
import { Button } from '@/components/ui/Button';
import type { EffectiveShopSettings } from '@/lib/settings';

export function AdminShell({
  settings,
  userEmail,
  children,
}: {
  settings: EffectiveShopSettings;
  userEmail?: string | null;
  children: React.ReactNode;
}) {
  const tAdminNav = useTranslations('admin.nav');
  const tNav = useTranslations('nav');
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const navItems = [
    { href: '/admin/dashboard', label: tAdminNav('dashboard'), icon: LayoutDashboard },
    { href: '/admin/products', label: tAdminNav('products'), icon: Package },
    { href: '/admin/stock', label: tAdminNav('stock'), icon: Boxes },
    { href: '/admin/orders', label: tAdminNav('orders'), icon: ClipboardList },
    { href: '/admin/customers', label: tAdminNav('customers'), icon: Users },
    { href: '/admin/settings', label: tAdminNav('settings'), icon: Settings },
  ];

  const navContent = (
    <div className="h-full flex flex-col justify-between gap-6">
      <div className="flex flex-col gap-5">
        <div>
          <p className="px-3 mb-2 type-eyebrow text-accent">
            {tAdminNav('console')}
          </p>

          <nav aria-label={tAdminNav('navigationLabel')} className="flex flex-col gap-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/admin/dashboard'
                  ? pathname === '/admin/dashboard' || pathname === '/admin'
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`h-9 px-3 rounded-theme-sm text-xs flex items-center gap-2.5 transition-colors ${
                    isActive
                      ? 'bg-primary/10 text-primary font-semibold'
                      : 'text-muted font-medium hover:text-foreground hover:bg-surface-alt'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${isActive ? 'text-primary' : 'text-muted'}`}
                    strokeWidth={isActive ? 2 : 1.5}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-border flex flex-col gap-0.5">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="h-9 px-3 rounded-theme-sm text-xs font-medium text-muted hover:text-foreground hover:bg-surface-alt flex items-center gap-2.5 transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{tAdminNav('viewStore')}</span>
          </Link>
          <Link
            href="/design-system"
            onClick={() => setMobileOpen(false)}
            className="h-9 px-3 rounded-theme-sm text-xs font-medium text-muted hover:text-foreground hover:bg-surface-alt flex items-center gap-2.5 transition-colors"
          >
            <Palette className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{tAdminNav('designSystem')}</span>
          </Link>
        </div>
      </div>

      <div className="pt-4 border-t border-border flex flex-col gap-2.5">
        {userEmail ? (
          <div className="px-2.5 py-2 rounded-theme-sm border border-border bg-surface-alt/60 flex items-center gap-2.5">
            <span className="h-7 w-7 rounded-full bg-primary text-primary-foreground text-xs font-medium inline-flex items-center justify-center shrink-0 uppercase">
              {userEmail.charAt(0)}
            </span>
            <span className="text-xs text-foreground font-medium truncate">{userEmail}</span>
          </div>
        ) : null}
        <Button
          variant="outline"
          size="sm"
          fullWidth
          onClick={async () => {
            await fetch('/api/admin-gate', { method: 'DELETE' }).catch(() => {});
            await signOut({ redirect: false });
            window.location.assign('/');
          }}
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{tAdminNav('signOut')}</span>
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-background text-foreground flex flex-col select-none">
      <Header
        mode="admin"
        settings={settings}
        onOpenAdminMenu={() => setMobileOpen(true)}
      />

      <div className="flex-1 flex min-w-0">
        {/* Sticky Desktop Sidebar */}
        <aside className="hidden lg:block w-60 shrink-0 border-r border-border bg-surface p-4 lg:sticky lg:top-16 lg:self-start lg:h-dvh overflow-y-auto">
          {navContent}
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0">
          <Section spacing="sm" surface="background" className="pt-5 md:pt-6">
            <Container size="wide">{children}</Container>
          </Section>
        </main>
      </div>

      {/* Mobile Drawer (Click outside or Escape to close) */}
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 bg-foreground/50 flex lg:hidden"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileOpen(false);
          }}
        >
          <div className="w-72 bg-surface h-full p-4 border-r border-border flex flex-col overflow-y-auto">
            <div className="pb-3 mb-3 border-b border-border flex items-center justify-between gap-2">
              <span className="font-heading text-base font-medium text-foreground truncate">
                {settings.shopName}
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label={tNav('closeAdminMenu')}
                className="h-9 w-9 inline-flex items-center justify-center rounded-theme-sm text-muted hover:text-foreground hover:bg-surface-alt cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 min-h-0">{navContent}</div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
