import React from 'react';
import { Grid2x2, Home, Menu, Search, ShoppingBag } from 'lucide-react';
import { shopConfig } from '@/config/shop.config';
import { Container } from '@/components/layout/primitives';

export function LoadingShell({
  showMobileNav = true,
  children,
}: {
  showMobileNav?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`min-h-dvh flex flex-col bg-background text-foreground ${
        showMobileNav ? 'pb-16 md:pb-0' : ''
      }`}
    >
      <header className="sticky top-0 z-40 h-14 md:h-16 bg-surface/95 backdrop-blur-sm border-b border-border">
        <Container className="h-full flex items-center justify-between gap-4">
          <span className="font-heading text-lg sm:text-xl font-medium tracking-tight text-foreground">
            <span className="sm:hidden">{shopConfig.shortName}</span>
            <span className="hidden sm:inline">{shopConfig.shopName}</span>
          </span>
          <div className="flex items-center gap-1">
            <span className="h-9 w-9 inline-flex items-center justify-center text-foreground">
              <Search className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="h-9 w-9 inline-flex items-center justify-center text-foreground">
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="md:hidden h-9 w-9 inline-flex items-center justify-center text-foreground">
              <Menu className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
        </Container>
      </header>

      <main className="flex-1">{children}</main>

      {showMobileNav ? (
        <nav
          aria-hidden="true"
          className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-surface/95 backdrop-blur-sm border-t border-border grid grid-cols-4 text-muted"
        >
          <div className="flex flex-col items-center justify-center gap-0.5">
            <Home className="h-4 w-4" />
            <span className="h-2 w-8 rounded bg-border/60" />
          </div>
          <div className="flex flex-col items-center justify-center gap-0.5">
            <Grid2x2 className="h-4 w-4" />
            <span className="h-2 w-8 rounded bg-border/60" />
          </div>
          <div className="flex flex-col items-center justify-center gap-0.5">
            <Search className="h-4 w-4" />
            <span className="h-2 w-8 rounded bg-border/60" />
          </div>
          <div className="flex flex-col items-center justify-center gap-0.5">
            <ShoppingBag className="h-4 w-4" />
            <span className="h-2 w-8 rounded bg-border/60" />
          </div>
        </nav>
      ) : null}
    </div>
  );
}
