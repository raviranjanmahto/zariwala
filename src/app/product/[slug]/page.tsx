import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { auth } from '@/auth';
import { Container, Section } from '@/components/layout/primitives';
import { StoreShell } from '@/components/layout/StoreShell';
import { ProductCard } from '@/components/store/ProductCard';
import { ProductDetailClient } from '@/components/store/ProductDetailClient';
import { DatabaseSetupBanner } from '@/components/ui/States';
import { getPublishedProductBySlug } from '@/lib/catalog';
import { getEffectiveShopSettings } from '@/lib/settings';
import { formatINR } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';

type ParamsInput = Promise<{ slug: string }>;

export async function generateMetadata({
  params,
}: {
  params: ParamsInput;
}): Promise<Metadata> {
  const { slug } = await params;
  const [{ product }, settings] = await Promise.all([
    getPublishedProductBySlug(slug),
    getEffectiveShopSettings(),
  ]);

  if (!product) {
    return { title: 'Design Not Found' };
  }

  const description = `${product.designNumber} · ${product.fabric} · Retail ${formatINR(
    product.retailPrice
  )} | Wholesale ${formatINR(product.wholesalePrice)} (MOQ ${product.moq}). ${
    product.description || settings.tagline
  }`;

  return {
    title: `${product.name} (${product.designNumber})`,
    description,
    openGraph: {
      type: 'website',
      title: `${product.name} — ${product.designNumber}`,
      description,
      images: product.images[0]?.url
        ? [{ url: product.images[0].url, alt: product.name }]
        : undefined,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: ParamsInput;
}) {
  const { slug } = await params;
  const [settings, tNav, tCat, tCommon, data, session] = await Promise.all([
    getEffectiveShopSettings(),
    getTranslations('nav'),
    getTranslations('categories'),
    getTranslations('common'),
    getPublishedProductBySlug(slug),
    auth(),
  ]);

  if (data.dbReady && !data.product) {
    notFound();
  }

  return (
    <StoreShell settings={settings} hideFooter hideMobileNav>
      <Section spacing="sm" surface="background" className="pt-5 md:pt-6 pb-24 md:pb-10">
        <Container>
          <div className="flex flex-col gap-5 md:gap-6">
            <div className="flex items-center justify-between gap-3">
              <nav aria-label="Breadcrumb" className="flex items-center gap-2 type-eyebrow text-muted overflow-x-auto whitespace-nowrap">
                <Link
                  href="/catalog"
                  className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tNav('catalog')}</span>
                </Link>
                {data.product ? (
                  <>
                    <span aria-hidden="true">/</span>
                    <Link
                      href={`/catalog?category=${encodeURIComponent(data.product.category)}`}
                      className="hover:text-foreground transition-colors"
                    >
                      {tCat.has(`${data.product.category}.name`)
                        ? tCat(`${data.product.category}.name`)
                        : data.product.category}
                    </Link>
                    <span aria-hidden="true">/</span>
                    <span className="text-foreground tabular-nums">{data.product.designNumber}</span>
                  </>
                ) : null}
              </nav>

              {session?.user ? (
                <Link
                  href="/admin/products"
                  className="type-eyebrow text-primary hover:underline underline-offset-4 shrink-0"
                >
                  {tNav('admin')}
                </Link>
              ) : null}
            </div>

            {!data.dbReady || !data.product ? (
              <DatabaseSetupBanner
                title={tCommon('dbSetupTitle')}
                description={tCommon('dbSetupDesc')}
                designSystemLabel={tCommon('viewDesignSystem')}
              />
            ) : (
              <>
                <ProductDetailClient product={data.product} settings={settings} />

                {data.related.length > 0 ? (
                  <div className="pt-8 border-t border-border flex flex-col gap-5">
                    <h2 className="text-foreground">Related Designs</h2>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                      {data.related.map((item) => (
                        <ProductCard
                          key={item.id}
                          product={item}
                          featureToggles={settings.featureToggles}
                        />
                      ))}
                    </div>
                  </div>
                ) : null}
              </>
            )}
          </div>
        </Container>
      </Section>
    </StoreShell>
  );
}
