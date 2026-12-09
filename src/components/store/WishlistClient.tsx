'use client';

import React from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import type { FeatureToggles } from '@/config/shop.config';
import { useWishlist } from '@/components/providers/WishlistProvider';
import { ProductCard } from '@/components/store/ProductCard';
import { Button, EmptyState } from '@/components/ui';
import type { SerializedProduct } from '@/lib/types';

export function WishlistClient({
  products,
  featureToggles,
}: {
  products: SerializedProduct[];
  featureToggles: FeatureToggles;
}) {
  const tCart = useTranslations('cart');
  const tHome = useTranslations('home');
  const { savedIds } = useWishlist();

  const savedProducts = products.filter((p) => savedIds.includes(p.id));

  if (savedProducts.length === 0) {
    return (
      <EmptyState
        title={tHome('newArrivalsTitle')}
        description={tCart('emptyDescription')}
        action={
          <Link href="/catalog">
            <Button variant="primary" size="md">
              {tCart('browseCatalog')}
            </Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
      {savedProducts.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          featureToggles={featureToggles}
        />
      ))}
    </div>
  );
}
