'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  Trash2,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Card, Stack } from '@/components/layout/primitives';
import { useCart } from '@/components/providers/CartProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { Badge, Button, EmptyState, Field, Input, Textarea, TextileImage } from '@/components/ui';
import type { EffectiveShopSettings } from '@/lib/settings';
import { z } from 'zod';
import { formatINR } from '@/lib/whatsapp';

const cartCustomerSchema = z.object({
  customerName: z.string().trim().min(2),
  customerCity: z.string().trim().min(2),
});

export function CartClient({ settings }: { settings: EffectiveShopSettings }) {
  const t = useTranslations('cart');
  const tProd = useTranslations('product');
  const { items, totalAmount, updateQuantity, removeItem, clearCart } = useCart();
  const { showToast } = useToast();

  const [customerName, setCustomerName] = useState('');
  const [customerCity, setCustomerCity] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [brokerName, setBrokerName] = useState('');
  const [note, setNote] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [submittedOrder, setSubmittedOrder] = useState<{
    orderNumber: string;
    whatsappUrl: string;
  } | null>(null);

  const handleSubmitOrder = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError('');

    const parsed = cartCustomerSchema.safeParse({ customerName, customerCity });
    if (!parsed.success) {
      setFormError(t('nameCityRequired'));
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerCity: customerCity.trim(),
          customerPhone: customerPhone.trim(),
          businessName: businessName.trim(),
          brokerName: brokerName.trim(),
          note: note.trim(),
          items: items.map((item) => ({
            productId: item.productId,
            color: item.color,
            pricingTier: item.pricingTier,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setFormError(data.error || t('saveOrderFailed'));
        showToast(data.error || t('saveOrderFailed'), 'error');
        return;
      }

      clearCart();
      setSubmittedOrder({
        orderNumber: data.orderNumber,
        whatsappUrl: data.whatsappUrl,
      });
      showToast(t('orderSavedTitle', { orderNumber: data.orderNumber }), 'success');
    } catch {
      setFormError(t('networkOrderError'));
      showToast(t('networkOrderError'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedOrder) {
    return (
      <Card padding="lg" className="max-w-xl mx-auto">
        <Stack gap="lg" align="center" className="text-center py-4">
          <div className="h-14 w-14 rounded-theme-md bg-success/10 text-success flex items-center justify-center">
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          </div>
          <Stack gap="xs" align="center">
            <h2>{t('orderSavedTitle', { orderNumber: submittedOrder.orderNumber })}</h2>
            <p className="text-sm text-muted max-w-md">
              {t('orderSavedDescription')}
            </p>
          </Stack>
          <Stack direction="horizontal" gap="sm" wrap justify="center">
            <a
              href={submittedOrder.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="primary" size="lg">
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>{t('openWhatsAppNow')}</span>
              </Button>
            </a>
            <Link href="/catalog">
              <Button variant="outline" size="lg">
                {t('browseCatalog')}
              </Button>
            </Link>
          </Stack>
        </Stack>
      </Card>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title={t('emptyTitle')}
        description={t('emptyDescription')}
        action={
          <Link href="/catalog">
            <Button variant="primary" size="md">
              {t('browseCatalog')}
            </Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Clean Hairline Cart Items List */}
      <div className="lg:col-span-7 divide-y divide-border border-y border-border">
        {items.map((item) => {
          const unitPrice =
            item.pricingTier === 'wholesale'
              ? item.wholesalePrice
              : item.retailPrice;
          const unitLabel = tProd(`units.${item.soldAs}`);

          return (
            <div key={`${item.productId}-${item.color}`} className="py-4 flex gap-4">
              <Link
                href={`/product/${item.slug}`}
                className="w-20 sm:w-24 shrink-0 overflow-hidden rounded-theme-sm border border-border bg-surface-alt"
              >
                <TextileImage src={item.imageUrl} alt={item.name} aspect="3/4" />
              </Link>

              <div className="flex-1 min-w-0 flex flex-col justify-between gap-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex flex-col gap-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="type-eyebrow text-muted tabular-nums">
                        {item.designNumber}
                        {item.color ? ` · ${item.color}` : ''}
                      </p>
                      <Badge tone={item.pricingTier === 'wholesale' ? 'accent' : 'neutral'}>
                        {t(`tierLabels.${item.pricingTier}`)}
                      </Badge>
                    </div>
                    <Link
                      href={`/product/${item.slug}`}
                      className="font-heading text-base font-medium text-foreground hover:text-primary line-clamp-1 transition-colors"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-muted tabular-nums">
                      {formatINR(unitPrice)} / {unitLabel} ({t('moqShort', { moq: item.moq })})
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.productId, item.color)}
                    aria-label={`${t('remove')} ${item.name}`}
                    className="h-8 w-8 inline-flex items-center justify-center text-muted hover:text-danger transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div className="inline-flex items-center border border-border rounded-theme-sm bg-surface">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.productId, item.color, item.quantity - 1)
                      }
                      aria-label={tProd('decreaseQty')}
                      className="h-8 w-8 inline-flex items-center justify-center text-foreground hover:bg-surface-alt transition-colors cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="w-8 text-center text-xs font-semibold tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.productId, item.color, item.quantity + 1)
                      }
                      aria-label={tProd('increaseQty')}
                      className="h-8 w-8 inline-flex items-center justify-center text-foreground hover:bg-surface-alt transition-colors cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <span className="text-sm sm:text-base font-semibold text-foreground tabular-nums">
                    {formatINR(unitPrice * item.quantity)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Right: Unboxed WhatsApp Checkout Form (No Nested Card) */}
      <div className="lg:col-span-5 lg:sticky lg:top-20 border-t lg:border-t-0 lg:border-l border-border pt-6 lg:pt-0 lg:pl-8">
        <form noValidate onSubmit={handleSubmitOrder}>
            <Stack gap="sm">
              <h3 className="font-heading text-xl font-medium text-foreground">{t('summaryTitle')}</h3>

              <div className="flex items-baseline justify-between py-2.5 border-y border-border tabular-nums">
                <span className="text-xs uppercase tracking-wider text-muted">{t('estimatedTotal')}</span>
                <span className="text-xl font-semibold text-foreground">
                  {formatINR(totalAmount)}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label={t('customerName')} htmlFor="cart-name" required>
                  <Input
                    id="cart-name"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (formError) setFormError('');
                    }}
                    placeholder={t('customerNamePlaceholder')}
                  />
                </Field>

                <Field label={t('customerCity')} htmlFor="cart-city" required>
                  <Input
                    id="cart-city"
                    value={customerCity}
                    onChange={(e) => {
                      setCustomerCity(e.target.value);
                      if (formError) setFormError('');
                    }}
                    placeholder={t('customerCityPlaceholder')}
                  />
                </Field>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label={t('customerPhone')} htmlFor="cart-phone">
                  <Input
                    id="cart-phone"
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 98XXX XXXXX"
                  />
                </Field>

                <Field label={t('businessName')} htmlFor="cart-business">
                  <Input
                    id="cart-business"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                  />
                </Field>
              </div>

              {settings.featureToggles.brokerMode ? (
                <Field label={t('brokerName')} htmlFor="cart-broker">
                  <Input
                    id="cart-broker"
                    value={brokerName}
                    onChange={(e) => setBrokerName(e.target.value)}
                  />
                </Field>
              ) : null}

              <Field label={t('orderNote')} htmlFor="cart-note">
                <Textarea
                  id="cart-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={t('orderNotePlaceholder')}
                />
              </Field>

              {formError ? (
                <p className="text-xs font-medium text-danger" role="alert">
                  {formError}
                </p>
              ) : null}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={submitting}
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>{submitting ? t('submitting') : t('sendWhatsAppOrder')}</span>
              </Button>

              <p className="text-xs text-muted text-center">{t('noPaymentNote')}</p>
            </Stack>
          </form>
      </div>
    </div>
  );
}
