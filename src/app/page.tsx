import Link from 'next/link';
import { ArrowRight, Layers, MessageCircle, ShieldCheck, Truck } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { shopConfig } from '@/config/shop.config';
import { Container, Section } from '@/components/layout/primitives';
import { StoreShell } from '@/components/layout/StoreShell';
import { ProductCard } from '@/components/store/ProductCard';
import { Button } from '@/components/ui/Button';
import { FadeIn } from '@/components/ui/MotionPrimitives';
import { DatabaseSetupBanner, EmptyState } from '@/components/ui/States';
import { TextileImage } from '@/components/ui/TextileImage';
import { getNewArrivals } from '@/lib/catalog';
import { getEffectiveShopSettings } from '@/lib/settings';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';

const PORTRAIT_CATEGORY_SLUGS = new Set([
  'bridal-silk-sarees',
  'organza-designer-sarees',
  'bandhani-festive-wear',
]);

export default async function HomePage() {
  const [settings, tHero, tHome, tBrand, tCat, tCommon, arrivals] = await Promise.all([
    getEffectiveShopSettings(),
    getTranslations('hero'),
    getTranslations('home'),
    getTranslations('brand'),
    getTranslations('categories'),
    getTranslations('common'),
    getNewArrivals(4),
  ]);

  const directWhatsAppUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    tBrand('whatsappCatalogInquiry', { shopName: settings.shopName })
  );

  return (
    <StoreShell settings={settings}>
      {/* 1. Tailored Full-Bleed Editorial Hero */}
      <section className="hero-stage border-b border-border">
        <picture className="absolute inset-0 block h-full w-full">
          <source
            media="(min-width: 768px)"
            srcSet="/images/hero-couture-desktop.jpg"
          />
          <img
            src="/images/hero-couture-mobile.jpg"
            alt={settings.shopName}
            fetchPriority="high"
            loading="eager"
            decoding="sync"
            className="h-full w-full object-cover object-top md:object-center"
          />
        </picture>

        <div className="hero-scrim absolute inset-0" aria-hidden="true" />

        <div className="relative z-10 h-full flex items-end pb-8 md:pb-12 lg:items-center lg:pb-0">
          <Container>
            <div className="max-w-xl flex flex-col gap-3.5 md:gap-4">
              <p className="type-eyebrow hero-ink-muted">
                {tHero('kicker', { year: settings.establishedYear })}
              </p>

              <h1 className="hero-ink">
                {tHero('headline')}
              </h1>

              <p className="text-sm md:text-base hero-ink-muted max-w-md leading-relaxed">
                {tHero('subtitle')}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-5">
                <Link
                  href="/catalog"
                  className="focus-ivory hero-cta-primary h-10 px-6 inline-flex items-center justify-center gap-2.5 border rounded-theme-btn text-xs uppercase tracking-widest font-medium transition-colors duration-200 whitespace-nowrap"
                >
                  <span>{tHero('ctaPrimary')}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>

                <a
                  href={directWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ivory editorial-link h-10 text-xs uppercase tracking-widest font-medium hero-ink hover:opacity-80 transition-opacity duration-200 whitespace-nowrap"
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tHero('ctaSecondary')}</span>
                </a>
              </div>
            </div>
          </Container>
        </div>
      </section>

      {/* 2. Signature Category Tiles (6-Column Lookbook Row on Desktop) */}
      <Section id="collections" spacing="md" surface="background" borderBottom>
        <Container>
          <div className="flex flex-col gap-6 md:gap-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="flex flex-col gap-1.5 max-w-xl">
                <p className="type-eyebrow text-accent">
                  {tHome('featuredCategoriesKicker')}
                </p>
                <h2 className="text-foreground">
                  {tHome('featuredCategoriesTitle')}
                </h2>
                <p className="text-sm text-muted">
                  {tHome('featuredCategoriesSubtitle')}
                </p>
              </div>

              <Link
                href="/catalog"
                className="editorial-link type-eyebrow text-primary self-start sm:self-auto shrink-0"
              >
                <span>{tHome('viewAll')}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 lg:gap-5">
              {shopConfig.categories.map((category, idx) => {
                const catName = tCat.has(`${category.slug}.name`)
                  ? tCat(`${category.slug}.name`)
                  : category.name;
                const isPortraitModel = PORTRAIT_CATEGORY_SLUGS.has(category.slug);
                const indexLabel = String(idx + 1).padStart(2, '0');

                return (
                  <FadeIn key={category.slug} delay={idx * 0.03}>
                    <Link
                      href={`/catalog?category=${encodeURIComponent(category.slug)}`}
                      className="group block"
                    >
                      <div className="relative border border-border rounded-theme-sm overflow-hidden bg-surface-alt transition-colors duration-200 group-hover:border-primary/40">
                        <TextileImage
                          src={category.imageUrl}
                          alt={catName}
                          aspect="3/4"
                          hoverZoom
                          imgClassName={isPortraitModel ? 'object-top' : 'object-center'}
                        />
                        <span
                          aria-hidden="true"
                          className="absolute top-0 left-0 z-10 px-2 py-0.5 bg-surface/95 backdrop-blur-xs border-r border-b border-border type-eyebrow text-foreground tabular-nums"
                        >
                          {indexLabel}
                        </span>
                      </div>
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <h3
                          title={catName}
                          className="min-w-0 truncate font-heading text-sm md:text-base font-medium leading-snug text-foreground group-hover:text-primary transition-colors"
                        >
                          {catName}
                        </h3>
                        <ArrowRight
                          className="h-3.5 w-3.5 shrink-0 text-muted opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-primary transition-all duration-200"
                          aria-hidden="true"
                        />
                      </div>
                    </Link>
                  </FadeIn>
                );
              })}
            </div>
          </div>
        </Container>
      </Section>

      {/* 3. New Arrivals Row (3:4 Editorial Cards with Second Image on Hover) */}
      <Section id="new-arrivals" spacing="md" surface="surface" borderBottom>
        <Container>
          <div className="flex flex-col gap-6 md:gap-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="flex flex-col gap-1.5 max-w-xl">
                <p className="type-eyebrow text-accent">
                  {tHome('newArrivalsKicker')}
                </p>
                <h2 className="text-foreground">
                  {tHome('newArrivalsTitle')}
                </h2>
                <p className="text-sm text-muted">
                  {tHome('newArrivalsSubtitle')}
                </p>
              </div>

              <Link
                href="/catalog"
                className="editorial-link type-eyebrow text-primary self-start sm:self-auto shrink-0"
              >
                <span>{tHome('viewAll')}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {!arrivals.dbReady ? (
              <DatabaseSetupBanner
                title={tCommon('dbSetupTitle')}
                description={tCommon('dbSetupDesc')}
                designSystemLabel={tCommon('viewDesignSystem')}
              />
            ) : arrivals.products.length === 0 ? (
              <EmptyState
                title={tHome('emptyArrivalsTitle')}
                description={tHome('emptyArrivalsDesc')}
                action={
                  <Link href="/admin/products">
                    <Button variant="primary" size="sm">
                      {tHome('openAdminProducts')}
                    </Button>
                  </Link>
                }
              />
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {arrivals.products.map((product, idx) => (
                  <FadeIn key={product.id} delay={idx * 0.04} className="h-full">
                    <ProductCard
                      product={product}
                      featureToggles={settings.featureToggles}
                    />
                  </FadeIn>
                ))}
              </div>
            )}
          </div>
        </Container>
      </Section>

      {/* 4. Editorial Heritage Story Section (Atelier Frame + Facts Strip) */}
      <Section id="our-story" spacing="md" surface="surface-alt" borderBottom>
        <Container>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center">
            <FadeIn className="md:col-span-5">
              <figure className="border border-border rounded-theme-sm overflow-hidden bg-surface">
                <TextileImage
                  src="/images/story-loom-craft.jpg"
                  alt={tHome('editorialLabel')}
                  aspect="4/3"
                />
                <figcaption className="px-4 py-2.5 border-t border-border flex items-center justify-between gap-3">
                  <span className="type-eyebrow text-accent">
                    {tHome('editorialLabel')}
                  </span>
                  <span className="text-xs text-muted tabular-nums">
                    EST. {settings.establishedYear}
                  </span>
                </figcaption>
              </figure>
            </FadeIn>

            <FadeIn delay={0.06} className="md:col-span-7">
              <div className="flex flex-col gap-4 max-w-2xl">
                <p className="type-eyebrow text-accent">
                  {tHome('storyKicker', { year: settings.establishedYear })}
                </p>

                <h2 className="text-foreground">
                  {tHome('storyTitle')}
                </h2>

                <div className="h-px w-12 bg-accent" aria-hidden="true" />

                <p className="text-sm md:text-base text-foreground leading-relaxed">
                  {tHome('storyLead')}
                </p>

                <p className="text-sm text-muted leading-relaxed">
                  {tHome('storyBody')}
                </p>

                <dl className="mt-1 pt-5 border-t border-border grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <dt className="type-eyebrow text-muted">
                      {tHome('storyFacts.establishedLabel')}
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-foreground">
                      {tHome('storyFacts.establishedValue', { year: settings.establishedYear })}
                    </dd>
                  </div>
                  <div>
                    <dt className="type-eyebrow text-muted">
                      {tHome('storyFacts.loomsLabel')}
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-foreground">
                      {tHome('storyFacts.loomsValue')}
                    </dd>
                  </div>
                  <div>
                    <dt className="type-eyebrow text-muted">
                      {tHome('storyFacts.wholesaleLabel')}
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-foreground">
                      {tHome('storyFacts.wholesaleValue')}
                    </dd>
                  </div>
                  <div>
                    <dt className="type-eyebrow text-muted">
                      {tHome('storyFacts.dispatchLabel')}
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-foreground">
                      {tHome('storyFacts.dispatchValue')}
                    </dd>
                  </div>
                </dl>

                <div className="pt-1">
                  <Link
                    href="/catalog"
                    className="editorial-link type-eyebrow text-primary"
                  >
                    <span>{tHome('storyCta')}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </FadeIn>
          </div>
        </Container>
      </Section>

      {/* 5. The Surat Promise — Breathable Editorial Trust Band */}
      <Section id="showroom" spacing="sm" surface="background">
        <Container>
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border">
            {(
              [
                {
                  icon: ShieldCheck,
                  kicker: tHome('trust.qualityKicker'),
                  title: tHome('trust.qualityTitle'),
                  desc: tHome('trust.qualityDesc'),
                },
                {
                  icon: Layers,
                  kicker: tHome('trust.wholesaleKicker'),
                  title: tHome('trust.wholesaleTitle'),
                  desc: tHome('trust.wholesaleDesc'),
                },
                {
                  icon: Truck,
                  kicker: tHome('trust.dispatchKicker'),
                  title: tHome('trust.dispatchTitle'),
                  desc: tHome('trust.dispatchDesc'),
                },
              ] as const
            ).map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.kicker}
                  className="py-5 md:py-2 md:px-7 first:pt-1 md:first:pl-0 last:pb-1 md:last:pr-0 flex flex-col gap-2"
                >
                  <div className="flex items-center gap-2 text-accent">
                    <Icon className="h-4 w-4 shrink-0" strokeWidth={1.25} aria-hidden="true" />
                    <span className="type-eyebrow">{pillar.kicker}</span>
                  </div>
                  <h3 className="font-heading text-lg font-medium text-foreground">
                    {pillar.title}
                  </h3>
                  <p className="text-xs md:text-sm text-muted leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </Container>
      </Section>
    </StoreShell>
  );
}
