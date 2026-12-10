'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Heart,
  MessageCircle,
  Minus,
  Plus,
  Share2,
  ShoppingBag,
  X,
  ZoomIn,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Stack } from '@/components/layout/primitives';
import { useCart } from '@/components/providers/CartProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { useWishlist } from '@/components/providers/WishlistProvider';
import { Badge, Button, Tabs, TextileImage } from '@/components/ui';
import type { EffectiveShopSettings } from '@/lib/settings';
import type { SerializedProduct } from '@/lib/types';
import {
  buildShareProductWhatsAppUrl,
  buildSingleProductWhatsAppMessage,
  buildWhatsAppUrl,
  formatINR,
} from '@/lib/whatsapp';

export function ProductDetailClient({
  product,
  settings,
}: {
  product: SerializedProduct;
  settings: EffectiveShopSettings;
}) {
  const t = useTranslations('product');
  const { addItem } = useCart();
  const { isSaved, toggleSaved } = useWishlist();
  const { showToast } = useToast();
  const saved = isSaved(product.id);

  const images =
    product.images.length > 0
      ? product.images
      : [{ url: '', alt: product.name }];

  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [zoomedIn, setZoomedIn] = useState(false);
  const [selectedColor, setSelectedColor] = useState(product.colors[0] ?? '');

  const allowRetail = settings.featureToggles.retailPricing;
  const allowWholesale = settings.featureToggles.wholesalePricing;

  const [pricingTier, setPricingTier] = useState<'retail' | 'wholesale'>(
    allowRetail ? 'retail' : 'wholesale'
  );
  const [quantity, setQuantity] = useState<number>(
    allowRetail ? 1 : Math.max(1, product.moq)
  );

  const touchStartX = useRef<number | null>(null);
  const primaryCtaRef = useRef<HTMLDivElement>(null);
  const [showStickyCta, setShowStickyCta] = useState(false);

  useEffect(() => {
    if (!zoomOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setZoomOpen(false);
        setZoomedIn(false);
      } else if (event.key === 'ArrowRight' && images.length > 1) {
        setActiveIndex((prev) => (prev + 1) % images.length);
      } else if (event.key === 'ArrowLeft' && images.length > 1) {
        setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [zoomOpen, images.length]);

  useEffect(() => {
    const el = primaryCtaRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowStickyCta(!entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const unitLabel = t(`units.${product.soldAs}`);
  const isOutOfStock = settings.featureToggles.stockTracking && product.stockQty <= 0;
  const isLowStock =
    settings.featureToggles.stockTracking &&
    product.stockQty > 0 &&
    product.stockQty <= product.lowStockThreshold;

  const effectiveTier: 'retail' | 'wholesale' =
    allowWholesale && (pricingTier === 'wholesale' || quantity >= product.moq)
      ? 'wholesale'
      : 'retail';

  const unitPrice =
    effectiveTier === 'wholesale' ? product.wholesalePrice : product.retailPrice;

  const handleTierSelect = (tier: 'retail' | 'wholesale') => {
    setPricingTier(tier);
    if (tier === 'wholesale' && quantity < product.moq) {
      setQuantity(product.moq);
    } else if (tier === 'retail' && quantity >= product.moq) {
      setQuantity(1);
    }
  };

  const handleQuantityChange = (next: number) => {
    const safe = Math.max(1, next);
    setQuantity(safe);
    if (allowWholesale && safe >= product.moq) {
      setPricingTier('wholesale');
    } else if (allowRetail && safe < product.moq) {
      setPricingTier('retail');
    }
  };

  const nextImage = () => setActiveIndex((prev) => (prev + 1) % images.length);
  const prevImage = () =>
    setActiveIndex((prev) => (prev - 1 + images.length) % images.length);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || images.length <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    if (Math.abs(delta) > 40) {
      if (delta < 0) nextImage();
      else prevImage();
    }
    touchStartX.current = null;
  };

  const currentUrl =
    typeof window !== 'undefined'
      ? window.location.href
      : `${process.env.NEXT_PUBLIC_APP_URL || ''}/product/${product.slug}`;

  const directOrderUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    buildSingleProductWhatsAppMessage({
      shopName: settings.shopName,
      designNumber: product.designNumber,
      productName: product.name,
      color: selectedColor,
      soldAs: product.soldAs,
      pricingTier: effectiveTier,
      unitPrice,
      quantity,
      productUrl: currentUrl,
    })
  );

  const shareUrl = buildShareProductWhatsAppUrl({
    shopName: settings.shopName,
    designNumber: product.designNumber,
    productName: product.name,
    retailPrice: product.retailPrice,
    wholesalePrice: product.wholesalePrice,
    moq: product.moq,
    soldAs: product.soldAs,
    productUrl: currentUrl,
  });

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      slug: product.slug,
      designNumber: product.designNumber,
      name: product.name,
      imageUrl: images[0]?.url ?? '',
      color: selectedColor,
      soldAs: product.soldAs,
      pricingTier: effectiveTier,
      retailPrice: product.retailPrice,
      wholesalePrice: product.wholesalePrice,
      moq: product.moq,
      quantity,
      stockQty: product.stockQty,
    });
    showToast(t('addedToCart', { name: product.name }), 'success');
  };

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pb-16 md:pb-0">
        {/* Left: Swipe & Zoom Gallery */}
        <div className="lg:col-span-6 lg:sticky lg:top-24">
          <Stack gap="sm">
            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="relative -mx-4 sm:mx-0 overflow-hidden sm:rounded-theme-md border-y sm:border border-border bg-surface-alt"
            >
              <button
                type="button"
                onClick={() => {
                  setZoomOpen(true);
                  setZoomedIn(false);
                }}
                aria-label={t('tapToZoom')}
                className="block w-full text-left cursor-zoom-in"
              >
                <TextileImage
                  src={images[activeIndex]?.url}
                  alt={images[activeIndex]?.alt || product.name}
                  aspect="3/4"
                  priority
                />
              </button>

              <div className="absolute bottom-3 right-3 px-3 py-1 bg-surface/90 border border-border rounded-theme-sm text-xs text-foreground inline-flex items-center gap-1 pointer-events-none">
                <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('tapToZoom')}</span>
              </div>
            </div>

            {images.length > 1 ? (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                {images.map((img, idx) => (
                  <button
                    key={`${img.url}-${idx}`}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`overflow-hidden rounded-theme-sm border transition-all cursor-pointer ${
                      idx === activeIndex
                        ? 'border-primary opacity-100'
                        : 'border-border opacity-70 hover:opacity-100'
                    }`}
                  >
                    <TextileImage
                      src={img.url}
                      alt={img.alt || t('viewImage', { name: product.name, index: idx + 1 })}
                      aspect="3/4"
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </Stack>
        </div>

        {/* Right: Unboxed Editorial Purchase Module */}
        <div className="lg:col-span-6">
          <div className="flex flex-col gap-5">
            <Stack gap="xs">
              <p className="type-eyebrow text-muted tabular-nums">
                <span>
                  {t('designNumber')}: <strong className="text-foreground">{product.designNumber}</strong>
                </span>
                <span aria-hidden="true"> · </span>
                <span>{product.fabric}</span>
                <span aria-hidden="true"> · </span>
                <span>{product.workType}</span>
              </p>
              <div className="flex items-start justify-between gap-3">
                <h1 className="type-h2 text-foreground">{product.name}</h1>
                <button
                  type="button"
                  onClick={() => {
                    const added = toggleSaved(product.id);
                    showToast(
                      added
                        ? t('savedWishlistToast', { name: product.name })
                        : t('removedWishlistToast', { name: product.name }),
                      'info'
                    );
                  }}
                  aria-pressed={saved}
                  aria-label={
                    saved
                      ? t('removeWishlist', { name: product.name })
                      : t('saveWishlist', { name: product.name })
                  }
                  className={`h-9 w-9 shrink-0 rounded-full border inline-flex items-center justify-center transition-colors cursor-pointer ${
                    saved
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-surface text-foreground border-border hover:border-primary hover:text-primary'
                  }`}
                >
                  <Heart
                    className="h-4 w-4"
                    fill={saved ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                </button>
              </div>

                {settings.featureToggles.stockTracking ? (
                  <div>
                    <Badge
                      tone={isOutOfStock ? 'danger' : isLowStock ? 'warning' : 'success'}
                    >
                      {isOutOfStock
                        ? t('outOfStock')
                        : isLowStock
                          ? t('lowStock', { count: product.stockQty })
                          : t('inStock', { count: product.stockQty })}
                    </Badge>
                  </div>
                ) : null}
              </Stack>

              {/* Pricing Breakdown (Active Tier Highlighted) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-border tabular-nums">
                {allowRetail ? (
                  <Stack
                    gap="none"
                    className={`transition-opacity ${
                      effectiveTier === 'retail' ? 'opacity-100' : 'opacity-55'
                    }`}
                  >
                    <span className="text-xs text-muted">{t('retailRate')}</span>
                    <span className="text-2xl font-semibold text-foreground">
                      {formatINR(product.retailPrice)}
                      <span className="text-xs font-normal text-muted"> / {unitLabel}</span>
                    </span>
                  </Stack>
                ) : null}

                {allowWholesale ? (
                  <Stack
                    gap="none"
                    className={`transition-opacity ${
                      effectiveTier === 'wholesale' ? 'opacity-100' : 'opacity-55'
                    }`}
                  >
                    <span className="text-xs text-accent font-medium">{t('wholesaleRate')}</span>
                    <span className="text-2xl font-semibold text-primary">
                      {formatINR(product.wholesalePrice)}
                      <span className="text-xs font-normal text-muted"> / {unitLabel}</span>
                    </span>
                    <span className="text-xs text-muted">
                      {t('moqLabel', { moq: product.moq, unit: unitLabel })}
                    </span>
                  </Stack>
                ) : null}
              </div>

              {product.description ? (
                <p className="text-sm text-muted">{product.description}</p>
              ) : null}

              {/* Color Selection */}
              {product.colors.length > 0 ? (
                <Stack gap="xs">
                  <span className="text-sm font-medium text-foreground">
                    {t('selectColor')}: <span className="text-muted">{selectedColor}</span>
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`h-9 px-3 text-xs font-medium rounded-theme-sm border transition-colors cursor-pointer ${
                          selectedColor === color
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-surface-alt text-foreground border-border hover:border-primary'
                        }`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </Stack>
              ) : null}

              {/* Tier Selector & Quantity Stepper */}
              <Stack gap="md">
                {allowRetail && allowWholesale ? (
                  <Stack gap="xs">
                    <span className="text-sm font-medium text-foreground">
                      {t('selectTier')}
                    </span>
                    <div className="grid grid-cols-2 gap-1 p-0.5 bg-surface-alt border border-border rounded-theme-sm">
                      <button
                        type="button"
                        onClick={() => handleTierSelect('retail')}
                        className={`h-8 px-3 text-xs font-medium rounded-theme-sm transition-colors cursor-pointer ${
                          effectiveTier === 'retail'
                            ? 'bg-surface text-foreground border border-border'
                            : 'text-muted hover:text-foreground'
                        }`}
                      >
                        {t('tierRetail')}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleTierSelect('wholesale')}
                        className={`h-8 px-3 text-xs font-medium rounded-theme-sm transition-colors cursor-pointer ${
                          effectiveTier === 'wholesale'
                            ? 'bg-primary text-primary-foreground'
                            : 'text-muted hover:text-foreground'
                        }`}
                      >
                        {t('tierWholesale', { moq: product.moq })}
                      </button>
                    </div>
                  </Stack>
                ) : null}

                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm font-medium text-foreground">
                    {t('quantity')} ({unitLabel})
                  </span>
                  <div className="flex items-center border border-border rounded-theme-sm bg-surface">
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(quantity - 1)}
                      aria-label={t('decreaseQty')}
                      className="h-9 w-9 inline-flex items-center justify-center text-foreground hover:bg-surface-alt cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="w-10 text-center text-xs font-semibold tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(quantity + 1)}
                      aria-label={t('increaseQty')}
                      className="h-9 w-9 inline-flex items-center justify-center text-foreground hover:bg-surface-alt cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {allowWholesale ? (
                  <p className="text-xs text-muted">
                    {t('moqNote', { moq: product.moq, unit: unitLabel })}
                  </p>
                ) : null}
              </Stack>

              {/* Primary Action Cluster */}
              <div ref={primaryCtaRef}>
              <Stack gap="sm">
                <a
                  href={directOrderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full"
                >
                  <Button variant="primary" size="lg" fullWidth disabled={isOutOfStock}>
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {t('orderWhatsApp')} · {formatINR(unitPrice * quantity)}
                    </span>
                  </Button>
                </a>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {settings.featureToggles.onlineOrders ? (
                    <Button
                      variant="secondary"
                      size="md"
                      fullWidth
                      disabled={isOutOfStock}
                      onClick={handleAddToCart}
                    >
                      <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                      <span>{t('addToCart')}</span>
                    </Button>
                  ) : null}

                  <a href={shareUrl} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="md" fullWidth>
                      <Share2 className="h-4 w-4" aria-hidden="true" />
                      <span>{t('shareWhatsApp')}</span>
                    </Button>
                  </a>
                </div>
              </Stack>
              </div>

              {/* Textile Specifications & Wholesale Tabs */}
              <div className="pt-4 border-t border-border">
                <Tabs
                  ariaLabel={t('specifications')}
                  items={[
                    {
                      id: 'specs',
                      label: t('specifications'),
                      content: (
                        <dl className="divide-y divide-border text-sm">
                          <div className="py-2 flex items-center justify-between gap-4">
                            <dt className="text-muted">{t('designNumber')}</dt>
                            <dd className="text-foreground font-medium tabular-nums">
                              {product.designNumber}
                            </dd>
                          </div>
                          <div className="py-2 flex items-center justify-between gap-4">
                            <dt className="text-muted">{t('fabric')}</dt>
                            <dd className="text-foreground">{product.fabric}</dd>
                          </div>
                          <div className="py-2 flex items-center justify-between gap-4">
                            <dt className="text-muted">{t('workType')}</dt>
                            <dd className="text-foreground">{product.workType}</dd>
                          </div>
                          <div className="py-2 flex items-center justify-between gap-4">
                            <dt className="text-muted">{t('soldAs')}</dt>
                            <dd className="text-foreground capitalize">{unitLabel}</dd>
                          </div>
                        </dl>
                      ),
                    },
                    {
                      id: 'wholesale',
                      label: t('wholesaleRate'),
                      content: (
                        <p className="text-sm text-muted">
                          {t('moqNote', { moq: product.moq, unit: unitLabel })}
                        </p>
                      ),
                    },
                    {
                      id: 'dispatch',
                      label: t('dispatchTabTitle'),
                      content: (
                        <p className="text-sm text-muted">
                          {t('dispatchTabContent', {
                            city: settings.city,
                            state: settings.state,
                            gst: settings.gstNumber,
                          })}
                        </p>
                      ),
                    },
                  ]}
                />
              </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky "Order on WhatsApp" Action Bar (only when main CTA is out of view) */}
      {showStickyCta ? (
        <div className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-surface/95 backdrop-blur-sm border-t border-border px-4 py-2.5 flex items-center gap-3">
          <div className="min-w-0 flex-1 tabular-nums">
            <p className="text-xs text-muted truncate">{product.designNumber}</p>
            <p className="text-sm font-semibold text-foreground">
              {formatINR(unitPrice * quantity)}
            </p>
          </div>
          <a href={directOrderUrl} target="_blank" rel="noopener noreferrer" className="shrink-0">
            <Button variant="primary" size="md" disabled={isOutOfStock}>
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>{t('orderWhatsApp')}</span>
            </Button>
          </a>
        </div>
      ) : null}

      {/* Fullscreen Lightbox Zoom Modal */}
      {zoomOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t('zoomDialogLabel')}
          className="fixed inset-0 z-50 bg-background flex flex-col"
        >
          <div className="h-14 md:h-16 px-4 sm:px-6 border-b border-border bg-surface/95 backdrop-blur-sm flex items-center justify-between shrink-0">
            <span className="type-eyebrow text-foreground tabular-nums">
              {product.designNumber} · {activeIndex + 1} / {images.length}
            </span>
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              aria-label={t('closeZoom')}
              className="h-9 w-9 inline-flex items-center justify-center rounded-theme-sm text-foreground hover:bg-surface-alt hover:text-primary transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="flex-1 overflow-auto flex items-center justify-center p-0"
          >
            <button
              type="button"
              onClick={() => setZoomedIn((z) => !z)}
              className="cursor-zoom-in w-full max-w-2xl aspect-3/4 flex items-center justify-center overflow-hidden bg-surface-alt"
            >
              <img
                src={images[activeIndex]?.url}
                alt={images[activeIndex]?.alt || product.name}
                referrerPolicy="no-referrer"
                className={`h-full w-full object-cover transition-transform duration-200 ${
                  zoomedIn ? 'scale-150 cursor-zoom-out' : 'scale-100'
                }`}
              />
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
