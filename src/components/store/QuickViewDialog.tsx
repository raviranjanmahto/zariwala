'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, MessageCircle, ShoppingBag, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { FeatureToggles } from '@/config/shop.config';
import { shopConfig } from '@/config/shop.config';
import { useCart } from '@/components/providers/CartProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { Button } from '@/components/ui/Button';
import { TextileImage } from '@/components/ui/TextileImage';
import type { SerializedProduct } from '@/lib/types';
import {
  buildSingleProductWhatsAppMessage,
  buildWhatsAppUrl,
  formatINR,
} from '@/lib/whatsapp';

export interface QuickViewDialogProps {
  product: SerializedProduct | null;
  featureToggles: FeatureToggles;
  onClose: () => void;
}

export function QuickViewDialog({
  product,
  featureToggles,
  onClose,
}: QuickViewDialogProps) {
  const tProduct = useTranslations('product');
  const tCommon = useTranslations('common');
  const { addItem } = useCart();
  const { showToast } = useToast();

  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  useEffect(() => {
    setActiveImageIdx(0);
  }, [product?.id]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (product) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [product]);

  // Light-dismiss fallback for browsers without <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = outside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && outside(e)) {
        dialog.close();
      }
    };

    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  if (!product) {
    return (
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        {...({ closedby: 'any' } as Record<string, string>)}
        onClose={onClose}
      />
    );
  }

  const images = product.images;
  const activeImg = images[activeImageIdx] || images[0];
  const primaryColor = product.colors[0] || '';
  const unitLabel = tProduct(`units.${product.soldAs}`);
  const isOutOfStock = featureToggles.stockTracking && product.stockQty <= 0;

  const handleAddToBag = () => {
    addItem({
      productId: product.id,
      slug: product.slug,
      designNumber: product.designNumber,
      name: product.name,
      imageUrl: images[0]?.url || '',
      color: primaryColor,
      soldAs: product.soldAs,
      pricingTier: 'retail',
      retailPrice: product.retailPrice,
      wholesalePrice: product.wholesalePrice,
      moq: product.moq,
      quantity: 1,
      stockQty: product.stockQty,
    });
    showToast(tProduct('addedToCart', { name: product.name }), 'success');
    onClose();
  };

  const whatsappUrl = buildWhatsAppUrl(
    shopConfig.whatsappNumber,
    buildSingleProductWhatsAppMessage({
      shopName: shopConfig.shopName,
      designNumber: product.designNumber,
      productName: product.name,
      color: primaryColor,
      pricingTier: 'retail',
      unitPrice: product.retailPrice,
      quantity: 1,
      soldAs: product.soldAs,
    })
  );

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as Record<string, string>)}
      onClose={onClose}
      className="m-auto w-full max-w-3xl bg-surface text-foreground border border-border p-0 shadow-theme-elevated max-h-dvh overflow-y-auto"
    >
      <div className="relative grid grid-cols-1 md:grid-cols-12">
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label={tCommon('closeModal')}
          className="absolute top-3 right-3 z-10 h-9 w-9 rounded-full inline-flex items-center justify-center bg-surface/95 border border-border text-foreground hover:border-primary hover:text-primary transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Left Image Frame */}
        <div className="md:col-span-6 bg-surface-alt border-b md:border-b-0 md:border-r border-border">
          <TextileImage
            src={activeImg?.url}
            alt={activeImg?.alt || product.name}
            aspect="3/4"
          />
          {images.length > 1 ? (
            <div className="flex items-center gap-2 p-3 border-t border-border bg-background">
              {images.slice(0, 4).map((img, idx) => (
                <button
                  key={`${img.url}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  aria-label={tProduct('viewImage', { name: product.name, index: idx + 1 })}
                  className={`w-14 border transition-colors cursor-pointer overflow-hidden ${
                    activeImageIdx === idx
                      ? 'border-primary'
                      : 'border-border opacity-70 hover:opacity-100'
                  }`}
                >
                  <TextileImage src={img.url} alt="" aspect="3/4" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Right Editorial Details */}
        <div className="md:col-span-6 p-6 md:p-8 flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-4">
            <p className="type-eyebrow text-accent tabular-nums">
              {product.designNumber} · {product.fabric}
            </p>

            <h2 id={titleId} className="type-h3 text-foreground pr-8">
              {product.name}
            </h2>

            <p className="text-sm text-muted leading-relaxed">
              {product.description}
            </p>

            <div className="pt-4 border-t border-border flex flex-col gap-1 tabular-nums">
              {featureToggles.retailPricing ? (
                <p className="text-xl font-medium text-foreground">
                  {formatINR(product.retailPrice)}
                  <span className="text-xs font-normal text-muted">
                    {' '}
                    / {unitLabel}
                  </span>
                </p>
              ) : null}

              {featureToggles.wholesalePricing ? (
                <p className="text-xs text-muted">
                  {tProduct('wholesaleRate')}:{' '}
                  <span className="text-foreground font-medium">
                    {formatINR(product.wholesalePrice)}
                  </span>{' '}
                  · MOQ {product.moq}
                </p>
              ) : null}
            </div>

            <dl className="grid grid-cols-2 gap-3 pt-2 text-xs border-t border-border">
              <div>
                <dt className="text-muted uppercase tracking-wider">{tProduct('workType')}</dt>
                <dd className="text-foreground font-medium mt-1">{product.workType}</dd>
              </div>
              {product.colors.length > 0 ? (
                <div>
                  <dt className="text-muted uppercase tracking-wider">{tProduct('selectColor')}</dt>
                  <dd className="text-foreground font-medium mt-1">
                    {product.colors.slice(0, 3).join(', ')}
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>

          <div className="flex flex-col gap-2.5 pt-4 border-t border-border">
            <Button
              variant="primary"
              size="md"
              fullWidth
              disabled={isOutOfStock}
              onClick={handleAddToBag}
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>{isOutOfStock ? tProduct('outOfStock') : tProduct('addToCart')}</span>
            </Button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="theme-btn-base h-9 px-4 text-xs uppercase tracking-wider font-medium gap-2 inline-flex items-center justify-center w-full border border-border bg-transparent text-foreground hover:bg-surface-alt transition-colors duration-150 whitespace-nowrap"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>{tProduct('orderWhatsApp')}</span>
            </a>

            <Link
              href={`/product/${product.slug}`}
              onClick={() => dialogRef.current?.close()}
              className="editorial-link text-xs uppercase tracking-widest text-primary font-medium self-start mt-1"
            >
              <span>{tProduct('viewFullDetails')}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </dialog>
  );
}
