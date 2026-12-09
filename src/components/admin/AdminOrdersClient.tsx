'use client';

import React, { useMemo, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Card, PageHeader, Stack } from '@/components/layout/primitives';
import { useToast } from '@/components/providers/ToastProvider';
import { Badge } from '@/components/ui/Badge';
import { Select } from '@/components/ui/FormControls';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState } from '@/components/ui/States';
import type { OrderStatus, SerializedOrder } from '@/lib/types';
import { buildWhatsAppUrl, formatINR } from '@/lib/whatsapp';

const STATUSES: OrderStatus[] = ['New', 'Confirmed', 'Dispatched', 'Done'];
const ORDERS_PER_PAGE = 10;

function getStatusBadgeVariant(status: OrderStatus) {
  switch (status) {
    case 'Done':
      return 'success' as const;
    case 'Dispatched':
      return 'accent' as const;
    case 'Confirmed':
      return 'primary' as const;
    default:
      return 'warning' as const;
  }
}

export function AdminOrdersClient({
  initialOrders,
}: {
  initialOrders: SerializedOrder[];
}) {
  const t = useTranslations('admin.orders');
  const tCart = useTranslations('cart');
  const tProd = useTranslations('product');
  const { showToast } = useToast();
  const [orders, setOrders] = useState<SerializedOrder[]>(initialOrders);
  const [statusFilter, setStatusFilter] = useState<'ALL' | OrderStatus>('ALL');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const statusLabel = (status: 'ALL' | OrderStatus) => {
    switch (status) {
      case 'ALL':
        return t('filterAll');
      case 'Confirmed':
        return t('statusConfirmed');
      case 'Dispatched':
        return t('statusDispatched');
      case 'Done':
        return t('statusDone');
      default:
        return t('statusNew');
    }
  };

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) {
        showToast(t('toastStatusError'), 'error');
        return;
      }
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status: nextStatus } : order
        )
      );
      showToast(t('toastStatusUpdated', { status: statusLabel(nextStatus) }), 'success');
    } catch {
      showToast(t('toastNetworkError'), 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const counts = useMemo(() => {
    const map: Record<'ALL' | OrderStatus, number> = {
      ALL: orders.length,
      New: 0,
      Confirmed: 0,
      Dispatched: 0,
      Done: 0,
    };
    for (const order of orders) {
      map[order.status] = (map[order.status] ?? 0) + 1;
    }
    return map;
  }, [orders]);

  const visibleOrders =
    statusFilter === 'ALL'
      ? orders
      : orders.filter((order) => order.status === statusFilter);

  const totalPages = Math.max(1, Math.ceil(visibleOrders.length / ORDERS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const paginatedOrders = visibleOrders.slice(
    (currentPage - 1) * ORDERS_PER_PAGE,
    currentPage * ORDERS_PER_PAGE
  );

  return (
    <Stack gap="xl">
      <PageHeader
        kicker={t('kicker')}
        title={t('title')}
        description={t('description')}
        actions={
          <div className="flex flex-wrap items-center gap-1 p-1 bg-surface-alt border border-border rounded-theme-sm">
            {(['ALL', ...STATUSES] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => {
                  setStatusFilter(status);
                  setPage(1);
                }}
                className={`min-h-10 px-3 text-xs font-medium rounded-theme-sm transition-colors cursor-pointer tabular-nums ${
                  statusFilter === status
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted hover:text-foreground'
                }`}
              >
                {statusLabel(status)} ({counts[status]})
              </button>
            ))}
          </div>
        }
      />

      {paginatedOrders.length === 0 ? (
        <EmptyState title={t('emptyTitle')} description={t('emptyDesc')} />
      ) : (
        <Stack gap="md">
          {paginatedOrders.map((order) => (
            <Card key={order.id} padding="md">
              <Stack gap="md">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border">
                  <Stack gap="xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-foreground tabular-nums">
                        {order.orderNumber}
                      </span>
                      <Badge tone={getStatusBadgeVariant(order.status)}>
                        {statusLabel(order.status)}
                      </Badge>
                      <span className="text-xs text-muted tabular-nums">
                        {new Date(order.createdAt).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <h4 className="text-foreground">
                      {order.customerName} — {order.customerCity}
                    </h4>
                    <p className="text-xs text-muted">
                      {[
                        order.customerPhone,
                        order.businessName,
                        order.brokerName
                          ? t('brokerPrefix', { name: order.brokerName })
                          : '',
                      ]
                        .filter(Boolean)
                        .join(' · ') || t('directInquiry')}
                    </p>
                  </Stack>

                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="text-lg font-semibold text-foreground tabular-nums whitespace-nowrap">
                      {formatINR(order.totalAmount)}
                    </span>

                    <div className="w-36 shrink-0">
                      <Select
                        aria-label={t('statusAria', { orderNumber: order.orderNumber })}
                        value={order.status}
                        disabled={updatingId === order.id}
                        onChange={(e) =>
                          handleStatusChange(order.id, e.target.value as OrderStatus)
                        }
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {statusLabel(s)}
                          </option>
                        ))}
                      </Select>
                    </div>

                    {order.customerPhone ? (
                      <a
                        href={buildWhatsAppUrl(
                          order.customerPhone,
                          `Namaste ${order.customerName}, regarding your order ${order.orderNumber} (${order.status}).`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="theme-btn-base min-h-11 px-3 py-2 text-xs bg-surface-alt text-foreground border-border hover:border-primary inline-flex items-center gap-1"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        <span>{t('followUp')}</span>
                      </a>
                    ) : null}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="border-b border-border text-muted">
                        <th className="py-2 pr-3 font-medium">{t('colDesign')}</th>
                        <th className="py-2 pr-3 font-medium">{t('colItem')}</th>
                        <th className="py-2 pr-3 font-medium">{t('colTier')}</th>
                        <th className="py-2 pr-3 font-medium text-right">{t('colQty')}</th>
                        <th className="py-2 pr-3 font-medium text-right">{t('colRate')}</th>
                        <th className="py-2 font-medium text-right">{t('colLineTotal')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {order.items.map((item, idx) => (
                        <tr
                          key={`${order.id}-${idx}`}
                          className="border-b border-border last:border-b-0"
                        >
                          <td className="py-2 pr-3 font-medium tabular-nums">
                            {item.designNumber}
                          </td>
                          <td className="py-2 pr-3">
                            {item.name}
                            {item.color ? ` (${item.color})` : ''}
                          </td>
                          <td className="py-2 pr-3">
                            <Badge tone={item.pricingTier === 'wholesale' ? 'accent' : 'neutral'}>
                              {tCart(`tierLabels.${item.pricingTier}`)}
                            </Badge>
                          </td>
                          <td className="py-2 pr-3 text-right tabular-nums">
                            {item.quantity} {tProd(`units.${item.soldAs}`)}
                          </td>
                          <td className="py-2 pr-3 text-right tabular-nums">
                            {formatINR(item.unitPrice)}
                          </td>
                          <td className="py-2 text-right font-semibold tabular-nums">
                            {formatINR(item.lineTotal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {order.note ? (
                  <p className="text-xs text-muted pt-2 border-t border-border">
                    {t('buyerNote')} <span className="text-foreground">{order.note}</span>
                  </p>
                ) : null}
              </Stack>
            </Card>
          ))}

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
