import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Container, Section } from '@/components/layout/primitives';
import { StoreShell } from '@/components/layout/StoreShell';
import { WishlistClient } from '@/components/store/WishlistClient';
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

export default async function WishlistPage() {
  const [settings, tNav, catalog] = await Promise.all([
    getEffectiveShopSettings(),
    getTranslations('nav'),
    queryPublishedCatalog({ sort: 'newest' }),
  ]);

  return (
    <StoreShell settings={settings}>
      <Section spacing="sm" surface="background" className="pt-5 md:pt-6">
        <Container>
          <div className="flex flex-col gap-5 md:gap-6">
            <div className="flex flex-col gap-1.5 max-w-xl">
              <h1 className="type-h2 text-foreground">{tNav('wishlist')}</h1>
            </div>
            <WishlistClient
              products={catalog.products}
              featureToggles={settings.featureToggles}
            />
          </div>
        </Container>
      </Section>
    </StoreShell>
  );
}
