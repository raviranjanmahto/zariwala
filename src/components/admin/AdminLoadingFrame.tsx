'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Boxes,
  ClipboardList,
  LayoutDashboard,
  Menu,
  Package,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { shopConfig } from '@/config/shop.config';
import { Container, Section } from '@/components/layout/primitives';

export function AdminLoadingFrame({ children }: { children: React.ReactNode }) {
  const tAdminNav = useTranslations('admin.nav');
  const tNav = useTranslations('nav');
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: '/admin/dashboard', label: tAdminNav('dashboard'), icon: LayoutDashboard },
    { href: '/admin/products', label: tAdminNav('products'), icon: Package },
    { href: '/admin/stock', label: tAdminNav('stock'), icon: Boxes },
    { href: '/admin/orders', label: tAdminNav('orders'), icon: ClipboardList },
    { href: '/admin/customers', label: tAdminNav('customers'), icon: Users },
    { href: '/admin/settings', label: tAdminNav('settings'), icon: Settings },
  ];

  const navList = (
    <>
      <p className="px-3 mb-2 type-eyebrow text-accent">{tAdminNav('console')}</p>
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
    </>
  );

  return (
    <div className="min-h-dvh bg-background text-foreground flex flex-col select-none">
      <header className="sticky top-0 z-40 h-14 md:h-16 bg-surface/95 backdrop-blur-sm border-b border-border">
        <Container size="wide" className="h-full flex items-center justify-between gap-4">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label={tNav('openAdminMenu')}
              className="lg:hidden h-9 w-9 inline-flex items-center justify-center rounded-theme-sm text-foreground hover:bg-surface-alt cursor-pointer"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
            <Link
              href="/admin/dashboard"
              className="h-9 inline-flex items-center font-heading text-lg md:text-xl font-medium leading-none text-foreground tracking-tight whitespace-nowrap"
            >
              <span className="sm:hidden">{shopConfig.shortName}</span>
              <span className="hidden sm:inline">{shopConfig.shopName}</span>
            </Link>
          </div>
        </Container>
      </header>

      <div className="flex-1 flex min-w-0">
        <aside className="hidden lg:block w-60 shrink-0 border-r border-border bg-surface p-4 admin-sidebar-sticky overflow-y-auto">
          {navList}
        </aside>

        <main className="flex-1 min-w-0">
          <Section spacing="sm" surface="background" className="pt-5 md:pt-6">
            <Container size="wide">{children}</Container>
          </Section>
        </main>
      </div>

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
                {shopConfig.shopName}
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
            {navList}
          </div>
        </div>
      ) : null}
    </div>
  );
}
