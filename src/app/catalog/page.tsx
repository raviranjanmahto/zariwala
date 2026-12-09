import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Container, Section } from '@/components/layout/primitives';
import { StoreShell } from '@/components/layout/StoreShell';
import { CatalogBrowser } from '@/components/store/CatalogBrowser';
import { DatabaseSetupBanner } from '@/components/ui/States';
import { queryPublishedCatalog } from '@/lib/catalog';
import { getEffectiveShopSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const tMeta = await getTranslations('meta');
  return {
    title: tMeta('catalogTitle'),
    description: tMeta('catalogDescription'),
  };
}

type SearchParamsInput = Promise<{
  q?: string;
  category?: string;
  fabric?: string;
  workType?: string;
  color?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
  page?: string;
}>;

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: SearchParamsInput;
}) {
  const sp = await searchParams;
  const sort =
    sp.sort === 'price-asc' || sp.sort === 'price-desc' || sp.sort === 'design'
      ? sp.sort
      : 'newest';

  const minPrice = sp.minPrice ? Number(sp.minPrice) : undefined;
  const maxPrice = sp.maxPrice ? Number(sp.maxPrice) : undefined;

  const [settings, tCatalog, tHome, tCommon, catalog] = await Promise.all([
    getEffectiveShopSettings(),
    getTranslations('catalog'),
    getTranslations('home'),
    getTranslations('common'),
    queryPublishedCatalog({
      q: sp.q,
      category: sp.category,
      fabric: sp.fabric,
      workType: sp.workType,
      color: sp.color,
      minPrice,
      maxPrice,
      sort,
    }),
  ]);

  const initialPage = Math.max(1, Number(sp.page) || 1);

  return (
    <StoreShell settings={settings}>
      <Section spacing="sm" surface="background" className="pt-5 md:pt-6">
        <Container>
          <div className="flex flex-col gap-5 md:gap-6">
            <div className="flex flex-col gap-1.5 max-w-xl">
              <p className="type-eyebrow text-accent">
                {tHome('featuredCategoriesKicker')}
              </p>
              <h1 className="type-h2 text-foreground">
                {tCatalog('title')}
              </h1>
              <p className="text-sm text-muted">
                {tCatalog('subtitle')}
              </p>
            </div>

            {!catalog.dbReady ? (
              <DatabaseSetupBanner
                title={tCommon('dbSetupTitle')}
                description={tCommon('dbSetupDesc')}
                designSystemLabel={tCommon('viewDesignSystem')}
              />
            ) : (
              <CatalogBrowser
                products={catalog.products}
                featureToggles={settings.featureToggles}
                initialPage={initialPage}
                initialFilters={{
                  q: sp.q ?? '',
                  category: sp.category ?? '',
                  fabric: sp.fabric ?? '',
                  workType: sp.workType ?? '',
                  color: sp.color ?? '',
                  minPrice: sp.minPrice ?? '',
                  maxPrice: sp.maxPrice ?? '',
                  sort,
                }}
              />
            )}
          </div>
        </Container>
      </Section>
    </StoreShell>
  );
}
