import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Container, Section } from '@/components/layout/primitives';
import { StoreShell } from '@/components/layout/StoreShell';
import { CartClient } from '@/components/store/CartClient';
import { getEffectiveShopSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const tMeta = await getTranslations('meta');
  return {
    title: tMeta('cartTitle'),
    description: tMeta('cartDescription'),
  };
}

export default async function CartPage() {
  const [settings, tCart] = await Promise.all([
    getEffectiveShopSettings(),
    getTranslations('cart'),
  ]);

  return (
    <StoreShell settings={settings} hideFooter>
      <Section spacing="sm" surface="background" className="pt-5 md:pt-6">
        <Container>
          <div className="flex flex-col gap-5 md:gap-6">
            <div className="flex flex-col gap-1.5 max-w-xl">
              <h1 className="type-h2 text-foreground">{tCart('title')}</h1>
              <p className="text-sm text-muted">{tCart('subtitle')}</p>
            </div>
            <CartClient settings={settings} />
          </div>
        </Container>
      </Section>
    </StoreShell>
  );
}
