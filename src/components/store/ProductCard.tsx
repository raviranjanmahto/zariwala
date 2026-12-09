'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Eye, Heart } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { FeatureToggles } from '@/config/shop.config';
import { useToast } from '@/components/providers/ToastProvider';
import { useWishlist } from '@/components/providers/WishlistProvider';
import { QuickViewDialog } from '@/components/store/QuickViewDialog';
import { TextileImage } from '@/components/ui/TextileImage';
import type { SerializedProduct } from '@/lib/types';
import { formatINR } from '@/lib/whatsapp';

export function ProductCard({
  product,
  featureToggles,
}: {
  product: SerializedProduct;
  featureToggles: FeatureToggles;
}) {
  const t = useTranslations('product');
  const { isSaved, toggleSaved } = useWishlist();
  const { showToast } = useToast();
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  const primaryImage = product.images[0]?.url;
  const secondaryImage = product.images[1]?.url;
  const saved = isSaved(product.id);
  const isOutOfStock = featureToggles.stockTracking && product.stockQty <= 0;

  const handleToggleWishlist = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const added = toggleSaved(product.id);
    showToast(
      added
        ? t('savedWishlistToast', { name: product.name })
        : t('removedWishlistToast', { name: product.name }),
      'info'
    );
  };

  const handleOpenQuickView = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setQuickViewOpen(true);
  };

  return (
    <>
      <article className="product-card group relative h-full flex flex-col">
        {/* 3:4 Portrait Media Frame with Secondary Image Hover Crossfade */}
        <div className="relative overflow-hidden border border-border rounded-theme-sm bg-surface-alt transition-colors duration-200 group-hover:border-primary/40">
          <Link
            href={`/product/${product.slug}`}
            className="block focus-visible:outline-offset-0"
            aria-label={product.name}
          >
            <TextileImage
              src={primaryImage}
              secondarySrc={secondaryImage}
              alt={product.images[0]?.alt || product.name}
              aspect="3/4"
              hoverZoom
            />
          </Link>

          {/* Subtle Hover & Focus-Within Icon Actions (Wishlist + Quick View) */}
          <div className="card-hover-actions absolute top-2.5 right-2.5 z-10 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={handleToggleWishlist}
              aria-pressed={saved}
              aria-label={
                saved
                  ? t('removeWishlist', { name: product.name })
                  : t('saveWishlist', { name: product.name })
              }
              className={`h-8 w-8 inline-flex items-center justify-center rounded-full border transition-colors duration-200 cursor-pointer ${
                saved
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-surface/95 text-foreground border-border hover:border-primary hover:text-primary'
              }`}
            >
              <Heart
                className="h-3.5 w-3.5"
                fill={saved ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={handleOpenQuickView}
              aria-label={t('quickView', { name: product.name })}
              className="h-8 w-8 inline-flex items-center justify-center rounded-full bg-surface/95 text-foreground border border-border hover:border-primary hover:text-primary transition-colors duration-200 cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Open Editorial Typographic Caption Block */}
        <div className="pt-3 flex-1 flex flex-col justify-between gap-2">
          <div className="flex flex-col gap-1">
            <p className="type-eyebrow text-muted truncate tabular-nums">
              <span>{product.designNumber}</span>
              <span aria-hidden="true"> · </span>
              <span>{product.fabric}</span>
            </p>

            <h3 className="font-heading text-base md:text-lg font-medium leading-snug text-foreground line-clamp-2">
              <Link
                href={`/product/${product.slug}`}
                className="transition-colors duration-200 group-hover:text-primary"
              >
                {product.name}
              </Link>
            </h3>
          </div>

          <div className="flex flex-col gap-0.5 tabular-nums">
            <div className="flex items-baseline justify-between gap-2">
              {featureToggles.retailPricing ? (
                <p className="text-sm font-semibold text-foreground">
                  {formatINR(product.retailPrice)}
                  <span className="text-xs font-normal text-muted">
                    {' '}
                    / {t(`units.${product.soldAs}`)}
                  </span>
                </p>
              ) : null}

              {isOutOfStock ? (
                <span className="text-xs text-danger font-medium">
                  {t('outOfStock')}
                </span>
              ) : null}
            </div>

            {featureToggles.wholesalePricing ? (
              <p className="text-xs text-muted">
                {t('wholesaleRate')}{' '}
                <span className="text-accent font-medium">
                  {formatINR(product.wholesalePrice)}
                </span>{' '}
                · MOQ {product.moq}
              </p>
            ) : null}
          </div>
        </div>
      </article>

      {quickViewOpen ? (
        <QuickViewDialog
          product={product}
          featureToggles={featureToggles}
          onClose={() => setQuickViewOpen(false)}
        />
      ) : null}
    </>
  );
}
