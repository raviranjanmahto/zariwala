import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { Container, Section } from '@/components/layout/primitives';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/States';

export default async function NotFound() {
  const t = await getTranslations('common');

  return (
    <Section spacing="lg" surface="background">
      <Container size="narrow">
        <EmptyState
          title={t('notFoundTitle')}
          description={t('notFoundDesc')}
          action={
            <Link href="/catalog">
              <Button variant="primary" size="md">
                {t('browseTextileCatalog')}
              </Button>
            </Link>
          }
        />
      </Container>
    </Section>
  );
}
