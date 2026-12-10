import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { Container, Section } from '@/components/layout/primitives';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/States';

export default async function NotFound() {
  const t = await getTranslations('common');
  const tNav = await getTranslations('nav');

  return (
    <Section spacing="lg" surface="background">
      <Container size="narrow">
        <EmptyState
          title={t('notFoundTitle')}
          description={t('notFoundDesc')}
          action={
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link href="/">
                <Button variant="outline" size="md">
                  {tNav('home')}
                </Button>
              </Link>
              <Link href="/catalog">
                <Button variant="primary" size="md">
                  {t('browseTextileCatalog')}
                </Button>
              </Link>
            </div>
          }
        />
      </Container>
    </Section>
  );
}
