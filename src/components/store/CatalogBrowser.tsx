'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { shopConfig, type FeatureToggles } from '@/config/shop.config';
import { Stack } from '@/components/layout/primitives';
import { ProductCard } from '@/components/store/ProductCard';
import {
  Button,
  CatalogGridSkeleton,
  DropdownSelect,
  EmptyState,
  Field,
  Input,
  Modal,
  Pagination,
} from '@/components/ui';
import type { SerializedProduct } from '@/lib/types';

export interface CatalogInitialFilters {
  q: string;
  category: string;
  fabric: string;
  workType: string;
  color: string;
  minPrice: string;
  maxPrice: string;
  sort: string;
}

export function CatalogBrowser({
  products,
  initialFilters,
  initialPage = 1,
  featureToggles,
}: {
  products: SerializedProduct[];
  initialFilters: CatalogInitialFilters;
  initialPage?: number;
  featureToggles: FeatureToggles;
}) {
  const t = useTranslations('catalog');
  const tCat = useTranslations('categories');
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [page, setPage] = useState(initialPage);
  const PAGE_SIZE = 12;

  const [filters, setFilters] = useState<CatalogInitialFilters>(initialFilters);

  const totalPages = Math.max(1, Math.ceil(products.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedProducts = products.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const buildQueryString = (next: CatalogInitialFilters, targetPage: number) => {
    const params = new URLSearchParams();
    if (next.q.trim()) params.set('q', next.q.trim());
    if (next.category) params.set('category', next.category);
    if (next.fabric) params.set('fabric', next.fabric);
    if (next.workType) params.set('workType', next.workType);
    if (next.color) params.set('color', next.color);
    if (next.minPrice) params.set('minPrice', next.minPrice);
    if (next.maxPrice) params.set('maxPrice', next.maxPrice);
    if (next.sort && next.sort !== 'newest') params.set('sort', next.sort);
    if (targetPage > 1) params.set('page', String(targetPage));
    return params.toString();
  };

  const applyFilters = (next: CatalogInitialFilters) => {
    setFilters(next);
    setPage(1);
    const qs = buildQueryString(next, 1);
    startTransition(() => {
      router.push(qs ? `/catalog?${qs}` : '/catalog');
    });
  };

  const resetFilters = () => {
    const empty: CatalogInitialFilters = {
      q: '',
      category: '',
      fabric: '',
      workType: '',
      color: '',
      minPrice: '',
      maxPrice: '',
      sort: 'newest',
    };
    setMobileFiltersOpen(false);
    applyFilters(empty);
  };

  const activeFilterCount = [
    filters.q,
    filters.category,
    filters.fabric,
    filters.workType,
    filters.color,
    filters.minPrice || filters.maxPrice ? 'price' : '',
  ].filter(Boolean).length;

  const hasActiveFilters = activeFilterCount > 0;

  const filterFields = (
    <Stack gap="md">
      <Field label={t('category')} htmlFor="filter-category">
        <DropdownSelect
          id="filter-category"
          value={filters.category}
          onChange={(val) => applyFilters({ ...filters, category: val })}
          options={[
            { value: '', label: t('allCategories') },
            ...shopConfig.categories.map((cat) => ({
              value: cat.slug,
              label: tCat.has(`${cat.slug}.name`) ? tCat(`${cat.slug}.name`) : cat.name,
            })),
          ]}
        />
      </Field>

      <Field label={t('fabric')} htmlFor="filter-fabric">
        <DropdownSelect
          id="filter-fabric"
          value={filters.fabric}
          onChange={(val) => applyFilters({ ...filters, fabric: val })}
          options={[
            { value: '', label: t('allFabrics') },
            ...shopConfig.fabricTypes.map((fabric) => ({
              value: fabric,
              label: fabric,
            })),
          ]}
        />
      </Field>

      <Field label={t('workType')} htmlFor="filter-work">
        <DropdownSelect
          id="filter-work"
          value={filters.workType}
          onChange={(val) => applyFilters({ ...filters, workType: val })}
          options={[
            { value: '', label: t('allWorkTypes') },
            ...shopConfig.workTypes.map((work) => ({
              value: work,
              label: work,
            })),
          ]}
        />
      </Field>

      <Field label={t('color')} htmlFor="filter-color">
        <DropdownSelect
          id="filter-color"
          value={filters.color}
          onChange={(val) => applyFilters({ ...filters, color: val })}
          options={[
            { value: '', label: t('allColors') },
            ...shopConfig.colorSwatches.map((swatch) => ({
              value: swatch.name,
              label: swatch.name,
            })),
          ]}
        />
      </Field>

      <Stack gap="xs">
        <span className="text-sm font-medium text-foreground">{t('priceRange')}</span>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            min={0}
            placeholder={t('minPrice')}
            aria-label={t('minPrice')}
            value={filters.minPrice}
            onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
            onBlur={() => applyFilters(filters)}
          />
          <Input
            type="number"
            min={0}
            placeholder={t('maxPrice')}
            aria-label={t('maxPrice')}
            value={filters.maxPrice}
            onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
            onBlur={() => applyFilters(filters)}
          />
        </div>
      </Stack>

      {hasActiveFilters ? (
        <Button variant="outline" size="sm" fullWidth onClick={resetFilters}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>{t('clearFilters')}</span>
        </Button>
      ) : null}
    </Stack>
  );

  return (
    <Stack gap="md">
      {/* Clean Editorial Underline Collection Tabs */}
      <div className="border-b border-border flex items-center gap-x-6 gap-y-2 overflow-x-auto lg:flex-wrap lg:overflow-visible">
        <button
          type="button"
          onClick={() => applyFilters({ ...filters, category: '' })}
          className={`pb-2.5 -mb-px text-xs uppercase tracking-wider font-medium whitespace-nowrap border-b transition-colors cursor-pointer ${!filters.category
            ? 'border-primary text-primary'
            : 'border-transparent text-muted hover:text-foreground'
            }`}
        >
          {t('allCategories')}
        </button>
        {shopConfig.categories.map((cat) => {
          const active = filters.category === cat.slug;
          const label = tCat.has(`${cat.slug}.name`) ? tCat(`${cat.slug}.name`) : cat.name;
          return (
            <button
              key={cat.slug}
              type="button"
              onClick={() =>
                applyFilters({ ...filters, category: active ? '' : cat.slug })
              }
              className={`pb-2.5 -mb-px text-xs uppercase tracking-wider font-medium whitespace-nowrap border-b transition-colors cursor-pointer ${active
                ? 'border-primary text-primary'
                : 'border-transparent text-muted hover:text-foreground'
                }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Minimal Filter & Sort Bar */}
      <div className="pb-3 border-b border-border flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <Button
            variant="ghost"
            size="sm"
            className="h-9 px-2 shrink-0"
            onClick={() => setMobileFiltersOpen(true)}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {t('filters')}
              {activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
            </span>
          </Button>

          <span className="text-xs text-muted truncate tabular-nums">
            {t('resultsCount', { count: products.length })}
          </span>
        </div>

        <div className="w-36 sm:w-48 shrink-0">
          <DropdownSelect
            variant="ghost"
            ariaLabel={t('sortBy')}
            value={filters.sort}
            onChange={(val) => applyFilters({ ...filters, sort: val })}
            options={[
              { value: 'newest', label: t('sortNewest') },
              { value: 'price-asc', label: t('sortPriceAsc') },
              { value: 'price-desc', label: t('sortPriceDesc') },
              { value: 'design', label: t('sortDesign') },
            ]}
          />
        </div>
      </div>

      {/* Active Filter Chips */}
      {hasActiveFilters ? (
        <div className="flex flex-wrap items-center gap-2">
          {filters.q ? (
            <button
              type="button"
              onClick={() => applyFilters({ ...filters, q: '' })}
              className="h-7 px-2.5 bg-surface-alt border border-border rounded-theme-sm inline-flex items-center gap-1.5 text-xs text-foreground hover:border-primary transition-colors cursor-pointer"
            >
              <span>&ldquo;{filters.q}&rdquo;</span>
              <X className="h-3 w-3 text-muted" aria-hidden="true" />
            </button>
          ) : null}
          {filters.fabric ? (
            <button
              type="button"
              onClick={() => applyFilters({ ...filters, fabric: '' })}
              className="h-7 px-2.5 bg-surface-alt border border-border rounded-theme-sm inline-flex items-center gap-1.5 text-xs text-foreground hover:border-primary transition-colors cursor-pointer"
            >
              <span>{filters.fabric}</span>
              <X className="h-3 w-3 text-muted" aria-hidden="true" />
            </button>
          ) : null}
          {filters.workType ? (
            <button
              type="button"
              onClick={() => applyFilters({ ...filters, workType: '' })}
              className="h-7 px-2.5 bg-surface-alt border border-border rounded-theme-sm inline-flex items-center gap-1.5 text-xs text-foreground hover:border-primary transition-colors cursor-pointer"
            >
              <span>{filters.workType}</span>
              <X className="h-3 w-3 text-muted" aria-hidden="true" />
            </button>
          ) : null}
          {filters.color ? (
            <button
              type="button"
              onClick={() => applyFilters({ ...filters, color: '' })}
              className="h-7 px-2.5 bg-surface-alt border border-border rounded-theme-sm inline-flex items-center gap-1.5 text-xs text-foreground hover:border-primary transition-colors cursor-pointer"
            >
              <span>{filters.color}</span>
              <X className="h-3 w-3 text-muted" aria-hidden="true" />
            </button>
          ) : null}
          {filters.minPrice || filters.maxPrice ? (
            <button
              type="button"
              onClick={() => applyFilters({ ...filters, minPrice: '', maxPrice: '' })}
              className="h-7 px-2.5 bg-surface-alt border border-border rounded-theme-sm inline-flex items-center gap-1.5 text-xs text-foreground hover:border-primary transition-colors cursor-pointer"
            >
              <span>
                ₹{filters.minPrice || '0'} – ₹{filters.maxPrice || '∞'}
              </span>
              <X className="h-3 w-3 text-muted" aria-hidden="true" />
            </button>
          ) : null}
          <button
            type="button"
            onClick={resetFilters}
            className="h-7 px-2 text-xs text-primary hover:underline underline-offset-4 cursor-pointer"
          >
            {t('clearFilters')}
          </button>
        </div>
      ) : null}

      {/* Full-Width 4-Column Editorial Product Grid */}
      {isPending ? (
        <CatalogGridSkeleton count={8} />
      ) : products.length === 0 ? (
        <EmptyState
          title={t('emptyTitle')}
          description={t('emptyDescription')}
          action={
            hasActiveFilters ? (
              <Button variant="primary" size="sm" onClick={resetFilters}>
                {t('clearFilters')}
              </Button>
            ) : undefined
          }
        />
      ) : (
        <Stack gap="lg">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {paginatedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                featureToggles={featureToggles}
              />
            ))}
          </div>
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={(nextPage) => {
              setPage(nextPage);
              const qs = buildQueryString(filters, nextPage);
              startTransition(() => {
                router.push(qs ? `/catalog?${qs}` : '/catalog');
              });
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </Stack>
      )}

      {/* Native-Style Bottom Sheet Filter Modal */}
      <Modal
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        title={t('filters')}
        size="sm"
        mobileSheet
        footer={
          <Button
            variant="primary"
            fullWidth
            onClick={() => {
              setMobileFiltersOpen(false);
              applyFilters(filters);
            }}
          >
            {t('applyFilters')}
          </Button>
        }
      >
        {filterFields}
      </Modal>
    </Stack>
  );
}
