'use client';

import React, { useState } from 'react';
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
import { Container, Section, Stack } from '@/components/layout/primitives';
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

  const navItems = [
    { href: '/admin', label: tAdminNav('dashboard'), icon: LayoutDashboard },
    { href: '/admin/products', label: tAdminNav('products'), icon: Package },
    { href: '/admin/stock', label: tAdminNav('stock'), icon: Boxes },
    { href: '/admin/orders', label: tAdminNav('orders'), icon: ClipboardList },
    { href: '/admin/customers', label: tAdminNav('customers'), icon: Users },
    { href: '/admin/settings', label: tAdminNav('settings'), icon: Settings },
  ];

  const navContent = (
    <Stack gap="lg" className="h-full justify-between">
      <Stack gap="md">
        <p className="px-3 text-xs uppercase tracking-widest text-muted">
          {tAdminNav('console')}
        </p>

        <nav aria-label={tAdminNav('navigationLabel')}>
          <Stack gap="xs">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/admin'
                  ? pathname === '/admin'
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`min-h-11 px-3 py-2 rounded-theme-sm text-sm font-medium flex items-center gap-3 transition-colors ${
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted hover:text-foreground hover:bg-surface-alt'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </Stack>
        </nav>
      </Stack>

      <Stack gap="sm" className="pt-4 border-t border-border">
        <Link
          href="/"
          className="min-h-11 px-3 py-2 rounded-theme-sm text-xs font-medium text-muted hover:text-foreground hover:bg-surface-alt flex items-center gap-2"
        >
          <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{tAdminNav('viewStore')}</span>
        </Link>
        <Link
          href="/design-system"
          className="min-h-11 px-3 py-2 rounded-theme-sm text-xs font-medium text-muted hover:text-foreground hover:bg-surface-alt flex items-center gap-2"
        >
          <Palette className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{tAdminNav('designSystem')}</span>
        </Link>
        {userEmail ? (
          <p className="px-3 text-xs text-muted truncate">{userEmail}</p>
        ) : null}
        <Button
          variant="outline"
          size="md"
          fullWidth
          onClick={() => signOut({ callbackUrl: '/admin/login' })}
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>{tAdminNav('signOut')}</span>
        </Button>
      </Stack>
    </Stack>
  );

  return (
    <div className="min-h-dvh bg-background text-foreground flex flex-col">
      <Header
        mode="admin"
        settings={settings}
        onOpenAdminMenu={() => setMobileOpen(true)}
      />

      <div className="flex-1 flex min-w-0">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0 border-r border-border bg-surface p-6">
          {navContent}
        </aside>

        {/* Main Content using Design System Section + Container Primitives */}
        <main className="flex-1 min-w-0">
          <Section spacing="md" surface="background">
            <Container size="wide">{children}</Container>
          </Section>
        </main>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 bg-foreground/50 flex lg:hidden">
          <div className="w-72 bg-surface h-full p-6 border-r border-border overflow-y-auto">
            <div className="flex justify-end mb-2">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label={tNav('closeAdminMenu')}
                className="h-11 w-11 inline-flex items-center justify-center rounded-theme-sm text-muted hover:text-foreground hover:bg-surface-alt cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            {navContent}
          </div>
        </div>
      ) : null}
    </div>
  );
}
