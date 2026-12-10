'use client';

import React, { useState } from 'react';
import { MessageCircle, Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Stack } from '@/components/layout/primitives';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/FormControls';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState } from '@/components/ui/States';
import type { SerializedCustomer } from '@/lib/types';
import { buildWhatsAppUrl, formatINR } from '@/lib/whatsapp';

const CUSTOMERS_PER_PAGE = 15;

export function AdminCustomersClient({
  initialCustomers,
}: {
  initialCustomers: SerializedCustomer[];
}) {
  const t = useTranslations('admin.customers');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const filtered = initialCustomers.filter((c) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q) ||
      c.businessName.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / CUSTOMERS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (currentPage - 1) * CUSTOMERS_PER_PAGE,
    currentPage * CUSTOMERS_PER_PAGE
  );

  return (
    <Stack gap="lg">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-border">
        <div className="flex flex-col gap-1">
          <p className="type-eyebrow text-accent">{t('kicker')}</p>
          <h1 className="type-h2 text-foreground">{t('title')}</h1>
          <p className="text-sm text-muted">{t('description')}</p>
        </div>

        <div className="relative w-full sm:w-72 shrink-0">
          <Search
            className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder={t('searchPlaceholder')}
            className="pl-9"
          />
        </div>
      </div>

      {paginated.length === 0 ? (
        <EmptyState title={t('emptyTitle')} description={t('emptyDesc')} />
      ) : (
        <Stack gap="md">
          {/* Mobile Buyer Cards (< md) */}
          <div className="md:hidden divide-y divide-border border-y border-border">
            {paginated.map((customer) => (
              <div key={customer.id} className="py-3.5 flex items-start justify-between gap-3">
                <div className="min-w-0 flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="text-sm font-medium text-foreground">{customer.name}</p>
                    {customer.businessName ? (
                      <Badge tone="accent">{t('tradeBadge')}</Badge>
                    ) : null}
                    {customer.totalOrders > 1 ? (
                      <Badge tone="success">{t('repeatBadge')}</Badge>
                    ) : null}
                  </div>
                  <p className="text-xs text-muted">
                    {[customer.city, customer.businessName, customer.phone]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                  <p className="text-xs text-muted tabular-nums">
                    {customer.totalOrders} {t('colOrders')} ·{' '}
                    <strong className="text-foreground">{formatINR(customer.totalSpent)}</strong>
                  </p>
                </div>

                {customer.phone ? (
                  <a
                    href={buildWhatsAppUrl(
                      customer.phone,
                      `Namaste ${customer.name}, greetings from our Surat showroom!`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t('whatsappAria', { name: customer.name })}
                    className="theme-btn-base h-9 px-3 text-xs bg-surface-alt text-foreground border border-border hover:border-primary inline-flex items-center gap-1.5 shrink-0"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('whatsappBtn')}</span>
                  </a>
                ) : null}
              </div>
            ))}
          </div>

          {/* Desktop Buyer Table (md+) */}
          <div className="hidden md:block border border-border rounded-theme-sm bg-surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-border bg-surface-alt text-xs text-muted">
                    <th className="p-3.5 font-medium">{t('colBuyer')}</th>
                    <th className="p-3.5 font-medium">{t('colCity')}</th>
                    <th className="p-3.5 font-medium">{t('colPhone')}</th>
                    <th className="p-3.5 font-medium text-right">{t('colOrders')}</th>
                    <th className="p-3.5 font-medium text-right">{t('colTotalValue')}</th>
                    <th className="p-3.5 font-medium">{t('colLastOrder')}</th>
                    <th className="p-3.5 font-medium text-right">{t('colContact')}</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((customer) => (
                    <tr
                      key={customer.id}
                      className="border-b border-border last:border-b-0 hover:bg-surface-alt/40"
                    >
                      <td className="p-3.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium text-foreground">{customer.name}</p>
                          {customer.businessName ? (
                            <Badge tone="accent">{t('tradeBadge')}</Badge>
                          ) : null}
                          {customer.totalOrders > 1 ? (
                            <Badge tone="success">{t('repeatBadge')}</Badge>
                          ) : null}
                        </div>
                        {customer.businessName ? (
                          <p className="text-xs text-muted">{customer.businessName}</p>
                        ) : null}
                      </td>
                      <td className="p-3.5 text-muted">{customer.city}</td>
                      <td className="p-3.5 text-muted tabular-nums">
                        {customer.phone || '—'}
                      </td>
                      <td className="p-3.5 text-right font-semibold tabular-nums">
                        {customer.totalOrders}
                      </td>
                      <td className="p-3.5 text-right font-semibold tabular-nums">
                        {formatINR(customer.totalSpent)}
                      </td>
                      <td className="p-3.5 text-xs text-muted tabular-nums whitespace-nowrap">
                        {new Date(customer.lastOrderAt).toLocaleDateString('en-IN')}
                      </td>
                      <td className="p-3.5 text-right">
                        {customer.phone ? (
                          <a
                            href={buildWhatsAppUrl(
                              customer.phone,
                              `Namaste ${customer.name}, greetings from our Surat showroom!`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={t('whatsappAria', { name: customer.name })}
                            className="theme-btn-base h-9 px-3 text-xs bg-surface-alt text-foreground border border-border hover:border-primary inline-flex items-center gap-1.5 whitespace-nowrap"
                          >
                            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t('whatsappBtn')}</span>
                          </a>
                        ) : (
                          <span className="text-xs text-muted">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="text-xs text-muted whitespace-nowrap tabular-nums">
              {t('buyersCount', { count: filtered.length })}
            </span>
            {totalPages > 1 ? (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={(nextPage) => {
                  setPage(nextPage);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            ) : null}
          </div>
        </Stack>
      )}
    </Stack>
  );
}
