import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { AdminLoginForm } from '@/components/admin/AdminLoginForm';
import { Header } from '@/components/layout/Header';
import { Container, Section } from '@/components/layout/primitives';
import { isDatabaseConfigured } from '@/lib/db';
import { getEffectiveShopSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const tMeta = await getTranslations('meta');
  return {
    title: tMeta('adminLoginTitle'),
    robots: { index: false, follow: false },
  };
}

export default async function AdminLoginPage() {
  const settings = await getEffectiveShopSettings();
  const dbConfigured = isDatabaseConfigured();

  return (
    <div className="min-h-dvh bg-background flex flex-col">
      <Header mode="auth" settings={settings} />
      <main className="flex-1 flex items-center">
        <Section spacing="md" surface="background" className="w-full">
          <Container size="narrow">
            <AdminLoginForm shopName={settings.shopName} dbConfigured={dbConfigured} />
          </Container>
        </Section>
      </main>
    </div>
  );
}
