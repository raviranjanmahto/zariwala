'use client';

import React from 'react';
import Link from 'next/link';
import { AlertTriangle, Database, Inbox, RefreshCw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Card, Grid, Stack } from '@/components/layout/primitives';
import { Button } from '@/components/ui/Button';

export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div
      className={`animate-pulse bg-border/60 rounded-theme-sm ${className}`.trim()}
      aria-hidden="true"
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col">
      <div className="border border-border rounded-theme-sm overflow-hidden bg-surface-alt">
        <Skeleton className="aspect-3/4 w-full rounded-none" />
      </div>
      <div className="pt-3 flex flex-col gap-1.5">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-3 w-36" />
      </div>
    </div>
  );
}

export function CatalogGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <Card padding="md">
      <Stack gap="sm">
        {Array.from({ length: rows }).map((_, idx) => (
          <div key={idx} className="grid grid-cols-4 gap-4 py-2 border-b border-border last:border-b-0">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-16" />
          </div>
        ))}
      </Stack>
    </Card>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <Card padding="lg" muted>
      <Stack gap="md" align="center" className="text-center py-8 max-w-md mx-auto">
        <div className="h-12 w-12 rounded-theme-md bg-surface border border-border flex items-center justify-center text-muted">
          <Inbox className="h-6 w-6" aria-hidden="true" />
        </div>
        <Stack gap="xs" align="center">
          <h3 className="text-foreground">{title}</h3>
          <p className="text-sm text-muted">{description}</p>
        </Stack>
        {action ? <div>{action}</div> : null}
      </Stack>
    </Card>
  );
}

export function ErrorState({
  title,
  description,
  onRetry,
  retryLabel,
}: {
  title: string;
  description: string;
  onRetry?: () => void;
  retryLabel?: string;
}) {
  const t = useTranslations('common');

  return (
    <Card padding="lg">
      <Stack gap="md" align="center" className="text-center py-6 max-w-md mx-auto">
        <div className="h-12 w-12 rounded-theme-md bg-danger/10 text-danger flex items-center justify-center">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>
        <Stack gap="xs" align="center">
          <h3 className="text-foreground">{title}</h3>
          <p className="text-sm text-muted">{description}</p>
        </Stack>
        {onRetry ? (
          <Button variant="outline" onClick={onRetry}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            {retryLabel || t('retry')}
          </Button>
        ) : null}
      </Stack>
    </Card>
  );
}

export function DatabaseSetupBanner({
  title,
  description,
  designSystemLabel,
}: {
  title: string;
  description: string;
  designSystemLabel: string;
}) {
  const t = useTranslations('common');

  return (
    <Card padding="lg" muted>
      <Stack gap="md">
        <Stack direction="horizontal" gap="md" align="center">
          <div className="h-11 w-11 rounded-theme-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Database className="h-5 w-5" aria-hidden="true" />
          </div>
          <Stack gap="none">
            <h3 className="text-foreground">{title}</h3>
            <p className="text-sm text-muted">{description}</p>
          </Stack>
        </Stack>
        <div className="p-4 bg-surface border border-border rounded-theme-sm text-xs font-mono text-foreground overflow-x-auto">
          <p>1. Set MONGODB_URI, AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD in .env.local</p>
          <p>2. Run: npm run create-admin</p>
          <p>3. Run: npm run seed</p>
        </div>
        <Stack direction="horizontal" gap="sm" wrap>
          <Link href="/design-system">
            <Button variant="primary" size="sm">
              {designSystemLabel}
            </Button>
          </Link>
          <Link href="/admin/login">
            <Button variant="outline" size="sm">
              {t('adminSignIn')}
            </Button>
          </Link>
        </Stack>
      </Stack>
    </Card>
  );
}
