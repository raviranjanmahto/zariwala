'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Boxes,
  ClipboardList,
  LayoutDashboard,
  Package,
  Settings,
  Users,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { shopConfig } from '@/config/shop.config';
import { Container, Section } from '@/components/layout/primitives';

export function AdminLoadingFrame({ children }: { children: React.ReactNode }) {
  const tAdminNav = useTranslations('admin.nav');
  const pathname = usePathname();

  const navItems = [
    { href: '/admin/dashboard', label: tAdminNav('dashboard'), icon: LayoutDashboard },
    { href: '/admin/products', label: tAdminNav('products'), icon: Package },
    { href: '/admin/stock', label: tAdminNav('stock'), icon: Boxes },
    { href: '/admin/orders', label: tAdminNav('orders'), icon: ClipboardList },
    { href: '/admin/customers', label: tAdminNav('customers'), icon: Users },
    { href: '/admin/settings', label: tAdminNav('settings'), icon: Settings },
  ];

  return (
    <div className="min-h-dvh bg-background text-foreground flex flex-col select-none">
      <header className="sticky top-0 z-40 h-14 md:h-16 bg-surface/95 backdrop-blur-sm border-b border-border">
        <Container size="wide" className="h-full flex items-center justify-between gap-4">
          <Link
            href="/admin/dashboard"
            className="h-9 inline-flex items-center font-heading text-lg md:text-xl font-medium leading-none text-foreground tracking-tight whitespace-nowrap"
          >
            <span className="sm:hidden">{shopConfig.shortName}</span>
            <span className="hidden sm:inline">{shopConfig.shopName}</span>
          </Link>
        </Container>
      </header>

      <div className="flex-1 flex min-w-0">
        <aside className="hidden lg:block w-60 shrink-0 border-r border-border bg-surface p-4 lg:sticky lg:top-16 lg:self-start lg:h-dvh overflow-y-auto">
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
        </aside>

        <main className="flex-1 min-w-0">
          <Section spacing="sm" surface="background" className="pt-5 md:pt-6">
            <Container size="wide">{children}</Container>
          </Section>
        </main>
      </div>
    </div>
  );
}
