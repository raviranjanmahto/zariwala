'use client';

import React, { useState } from 'react';
import { MessageCircle, Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Card, PageHeader, Stack } from '@/components/layout/primitives';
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
    <Stack gap="xl">
      <PageHeader kicker={t('kicker')} title={t('title')} description={t('description')} />

      <Card padding="sm">
        <div className="flex items-center gap-3">
          <Search className="h-4 w-4 text-muted shrink-0" aria-hidden="true" />
          <Input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder={t('searchPlaceholder')}
          />
          <span className="text-xs text-muted whitespace-nowrap tabular-nums">
            {t('buyersCount', { count: filtered.length })}
          </span>
        </div>
      </Card>

      {paginated.length === 0 ? (
        <EmptyState title={t('emptyTitle')} description={t('emptyDesc')} />
      ) : (
        <Stack gap="md">
          <Card padding="none">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-border bg-surface-alt text-xs text-muted">
                    <th className="p-4 font-medium">{t('colBuyer')}</th>
                    <th className="p-4 font-medium">{t('colCity')}</th>
                    <th className="p-4 font-medium">{t('colPhone')}</th>
                    <th className="p-4 font-medium text-right">{t('colOrders')}</th>
                    <th className="p-4 font-medium text-right">{t('colTotalValue')}</th>
                    <th className="p-4 font-medium">{t('colLastOrder')}</th>
                    <th className="p-4 font-medium text-right">{t('colContact')}</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((customer) => (
                    <tr
                      key={customer.id}
                      className="border-b border-border last:border-b-0 hover:bg-surface-alt/40"
                    >
                      <td className="p-4">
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
                      <td className="p-4 text-muted">{customer.city}</td>
                      <td className="p-4 text-muted tabular-nums">
                        {customer.phone || '—'}
                      </td>
                      <td className="p-4 text-right font-semibold tabular-nums">
                        {customer.totalOrders}
                      </td>
                      <td className="p-4 text-right font-semibold tabular-nums">
                        {formatINR(customer.totalSpent)}
                      </td>
                      <td className="p-4 text-xs text-muted tabular-nums whitespace-nowrap">
                        {new Date(customer.lastOrderAt).toLocaleDateString('en-IN')}
                      </td>
                      <td className="p-4 text-right">
                        {customer.phone ? (
                          <a
                            href={buildWhatsAppUrl(
                              customer.phone,
                              `Namaste ${customer.name}, greetings from our Surat showroom!`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={t('whatsappAria', { name: customer.name })}
                            className="theme-btn-base min-h-10 px-3 py-1 text-xs bg-surface-alt text-foreground border-border hover:border-primary inline-flex items-center gap-1"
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
          </Card>

          {totalPages > 1 ? (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          ) : null}
        </Stack>
      )}
    </Stack>
  );
}
