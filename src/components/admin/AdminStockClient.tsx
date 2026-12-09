'use client';

import React, { useState } from 'react';
import { AlertTriangle, Minus, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Card, Grid, PageHeader, Stack } from '@/components/layout/primitives';
import { useToast } from '@/components/providers/ToastProvider';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select } from '@/components/ui/FormControls';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState } from '@/components/ui/States';
import type { SerializedProduct, SerializedStockLog } from '@/lib/types';

const LOGS_PER_PAGE = 15;

function getReasonBadgeVariant(reason: SerializedStockLog['reason']) {
  switch (reason) {
    case 'restock':
      return 'success' as const;
    case 'order':
      return 'primary' as const;
    case 'import':
      return 'accent' as const;
    default:
      return 'neutral' as const;
  }
}

export function AdminStockClient({
  initialProducts,
  initialLogs,
}: {
  initialProducts: SerializedProduct[];
  initialLogs: SerializedStockLog[];
}) {
  const t = useTranslations('admin.stock');
  const { showToast } = useToast();
  const [products, setProducts] = useState(initialProducts);
  const [logs, setLogs] = useState(initialLogs);

  const [selectedProductId, setSelectedProductId] = useState(initialProducts[0]?.id ?? '');
  const [changeAmount, setChangeAmount] = useState('10');
  const [reason, setReason] = useState<'restock' | 'adjustment' | 'order'>('restock');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [onlyLowStock, setOnlyLowStock] = useState(false);
  const [logPage, setLogPage] = useState(1);

  const reasonLabel = (r: SerializedStockLog['reason']) => {
    switch (r) {
      case 'restock':
        return t('reasonRestock');
      case 'order':
        return t('reasonOrder');
      case 'import':
        return t('reasonImport');
      default:
        return t('reasonAdjustment');
    }
  };

  const lowStockList = products.filter((p) => p.stockQty <= p.lowStockThreshold);
  const visibleInventory = onlyLowStock ? lowStockList : products;

  const totalLogPages = Math.max(1, Math.ceil(logs.length / LOGS_PER_PAGE));
  const currentLogPage = Math.min(logPage, totalLogPages);
  const paginatedLogs = logs.slice(
    (currentLogPage - 1) * LOGS_PER_PAGE,
    currentLogPage * LOGS_PER_PAGE
  );

  const applyAdjustment = async (
    productId: string,
    delta: number,
    adjReason: 'restock' | 'adjustment' | 'order',
    adjNote: string
  ) => {
    setSubmitting(true);
    try {
      const res = await fetch('/api/stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          change: delta,
          reason: adjReason,
          note: adjNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || t('toastUpdateError'), 'error');
        return;
      }

      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, stockQty: data.stockQty } : p))
      );
      if (data.log) {
        setLogs((prev) => [data.log, ...prev]);
        setLogPage(1);
      }
      setNote('');
      showToast(t('toastUpdated'), 'success');
    } catch {
      showToast(t('toastNetworkError'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFormSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const delta = Number(changeAmount);
    if (!selectedProductId || !Number.isFinite(delta) || delta === 0) {
      showToast(t('toastNonZeroError'), 'error');
      return;
    }
    await applyAdjustment(selectedProductId, delta, reason, note);
  };

  return (
    <Stack gap="xl">
      <PageHeader kicker={t('kicker')} title={t('title')} description={t('description')} />

      {lowStockList.length > 0 ? (
        <Card padding="md" muted>
          <Stack gap="sm">
            <div className="flex items-center gap-2 text-warning">
              <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
              <h4 className="text-foreground">
                {t('lowStockAlertBanner', { count: lowStockList.length })}
              </h4>
            </div>
            <div className="flex flex-wrap gap-2">
              {lowStockList.slice(0, 8).map((item) => (
                <Badge
                  key={item.id}
                  tone={item.stockQty === 0 ? 'danger' : 'warning'}
                >
                  {t('leftLabel', { design: item.designNumber, count: item.stockQty })}
                </Badge>
              ))}
            </div>
          </Stack>
        </Card>
      ) : null}

      <Grid cols={2} gap="lg">
        {/* Manual Adjustment Form */}
        <Card padding="lg">
          <form onSubmit={handleFormSubmit}>
            <Stack gap="md">
              <h3>{t('recordMovementTitle')}</h3>
              <Field label={t('selectDesign')} htmlFor="stock-product" required>
                <Select
                  id="stock-product"
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {t('currentStockOption', {
                        design: p.designNumber,
                        name: p.name,
                        qty: p.stockQty,
                      })}
                    </option>
                  ))}
                </Select>
              </Field>

              <Grid cols={2} gap="sm">
                <Field
                  label={t('qtyChangeLabel')}
                  htmlFor="stock-delta"
                  hint={t('qtyChangeHint')}
                  required
                >
                  <Input
                    id="stock-delta"
                    type="number"
                    required
                    value={changeAmount}
                    onChange={(e) => setChangeAmount(e.target.value)}
                  />
                </Field>
                <Field label={t('reasonLabel')} htmlFor="stock-reason" required>
                  <Select
                    id="stock-reason"
                    value={reason}
                    onChange={(e) =>
                      setReason(e.target.value as 'restock' | 'adjustment' | 'order')
                    }
                  >
                    <option value="restock">{t('reasonRestock')}</option>
                    <option value="adjustment">{t('reasonAdjustment')}</option>
                    <option value="order">{t('reasonOrder')}</option>
                  </Select>
                </Field>
              </Grid>

              <Field label={t('auditNoteLabel')} htmlFor="stock-note">
                <Input
                  id="stock-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={t('auditNotePlaceholder')}
                />
              </Field>

              <Button
                type="submit"
                variant="primary"
                size="md"
                loading={submitting}
                disabled={!selectedProductId}
              >
                {t('saveAdjustment')}
              </Button>
            </Stack>
          </form>
        </Card>

        {/* Quick Inventory Table */}
        <Card padding="none">
          <div className="p-4 border-b border-border flex flex-wrap items-center justify-between gap-2">
            <h3>{t('inventorySnapshot')}</h3>
            <div className="flex items-center gap-1 p-1 bg-surface-alt border border-border rounded-theme-sm">
              <button
                type="button"
                onClick={() => setOnlyLowStock(false)}
                className={`min-h-9 px-3 text-xs font-medium rounded-theme-sm cursor-pointer ${
                  !onlyLowStock
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted hover:text-foreground'
                }`}
              >
                {t('filterAll', { count: products.length })}
              </button>
              <button
                type="button"
                onClick={() => setOnlyLowStock(true)}
                className={`min-h-9 px-3 text-xs font-medium rounded-theme-sm cursor-pointer ${
                  onlyLowStock
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted hover:text-foreground'
                }`}
              >
                {t('filterLow', { count: lowStockList.length })}
              </button>
            </div>
          </div>
          {visibleInventory.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title={onlyLowStock ? t('emptyLowTitle') : t('emptyInvTitle')}
                description={onlyLowStock ? t('emptyLowDesc') : t('emptyInvDesc')}
              />
            </div>
          ) : (
            <div className="overflow-x-auto max-h-96 overflow-y-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-border bg-surface-alt text-xs text-muted">
                    <th className="p-3 font-medium">{t('colDesign')}</th>
                    <th className="p-3 font-medium text-right">{t('colStock')}</th>
                    <th className="p-3 font-medium text-right">{t('colQuickAdjust')}</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleInventory.map((item) => (
                    <tr
                      key={item.id}
                      className="border-b border-border last:border-b-0"
                    >
                      <td className="p-3 min-w-0">
                        <p className="font-medium tabular-nums whitespace-nowrap">
                          {item.designNumber}
                        </p>
                        <p className="text-xs text-muted truncate max-w-44">{item.name}</p>
                      </td>
                      <td className="p-3 text-right whitespace-nowrap">
                        <Badge
                          tone={
                            item.stockQty === 0
                              ? 'danger'
                              : item.stockQty <= item.lowStockThreshold
                                ? 'warning'
                                : 'success'
                          }
                        >
                          {item.stockQty}
                        </Badge>
                      </td>
                      <td className="p-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={submitting || item.stockQty <= 0}
                            onClick={() =>
                              applyAdjustment(item.id, -1, 'adjustment', 'Quick -1')
                            }
                            aria-label={t('deductOne', { design: item.designNumber })}
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={submitting}
                            onClick={() =>
                              applyAdjustment(item.id, 5, 'restock', 'Quick +5 restock')
                            }
                            aria-label={t('addFive', { design: item.designNumber })}
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>5</span>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </Grid>

      {/* Chronological Stock Audit Log */}
      <Stack gap="md">
        <Card padding="none">
          <div className="p-4 border-b border-border flex items-center justify-between gap-2">
            <h3>{t('auditLogTitle')}</h3>
            <span className="text-xs text-muted tabular-nums">
              {t('entriesCount', { count: logs.length })}
            </span>
          </div>
          {paginatedLogs.length === 0 ? (
            <div className="p-6">
              <EmptyState title={t('emptyLogTitle')} description={t('emptyLogDesc')} />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-border bg-surface-alt text-xs text-muted">
                    <th className="p-4 font-medium">{t('colDate')}</th>
                    <th className="p-4 font-medium">{t('colDesign')}</th>
                    <th className="p-4 font-medium">{t('colReason')}</th>
                    <th className="p-4 font-medium text-right">{t('colChange')}</th>
                    <th className="p-4 font-medium text-right">{t('colStock')}</th>
                    <th className="p-4 font-medium">{t('colNote')}</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedLogs.map((log) => (
                    <tr
                      key={log.id}
                      className="border-b border-border last:border-b-0"
                    >
                      <td className="p-4 text-xs text-muted whitespace-nowrap tabular-nums">
                        {new Date(log.createdAt).toLocaleString('en-IN')}
                      </td>
                      <td className="p-4 font-medium tabular-nums whitespace-nowrap">
                        {log.designNumber}
                      </td>
                      <td className="p-4">
                        <Badge tone={getReasonBadgeVariant(log.reason)}>
                          {reasonLabel(log.reason)}
                        </Badge>
                      </td>
                      <td
                        className={`p-4 text-right font-semibold tabular-nums ${
                          log.change > 0 ? 'text-success' : 'text-danger'
                        }`}
                      >
                        {log.change > 0 ? `+${log.change}` : log.change}
                      </td>
                      <td className="p-4 text-right text-xs text-muted tabular-nums whitespace-nowrap">
                        {log.previousQty} →{' '}
                        <strong className="text-foreground">{log.newQty}</strong>
                      </td>
                      <td className="p-4 text-xs text-muted">{log.note || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {totalLogPages > 1 ? (
          <Pagination
            currentPage={currentLogPage}
            totalPages={totalLogPages}
            onPageChange={setLogPage}
          />
        ) : null}
      </Stack>
    </Stack>
  );
}
