import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { auth } from '@/auth';
import { AdminProductsClient } from '@/components/admin/AdminProductsClient';
import { AdminShell } from '@/components/admin/AdminShell';
import { DatabaseSetupBanner } from '@/components/ui/States';
import { serializeProduct } from '@/lib/catalog';
import { connectDB, isDatabaseConfigured } from '@/lib/db';
import { getEffectiveShopSettings } from '@/lib/settings';
import { Product } from '@/models/Product';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const tMeta = await getTranslations('meta');
  return {
    title: tMeta('adminProductsTitle'),
    robots: { index: false, follow: false },
  };
}

export default async function AdminProductsPage() {
  const session = await auth();
  if (!session?.user) redirect('/admin/login');

  const [settings, tCommon] = await Promise.all([
    getEffectiveShopSettings(),
    getTranslations('common'),
  ]);

  if (!isDatabaseConfigured()) {
    return (
      <AdminShell settings={settings} userEmail={session.user.email}>
        <DatabaseSetupBanner
          title={tCommon('dbSetupTitle')}
          description={tCommon('dbSetupDesc')}
          designSystemLabel={tCommon('viewDesignSystem')}
        />
      </AdminShell>
    );
  }

  await connectDB();
  const docs = await Product.find().sort({ createdAt: -1 }).limit(200).lean();
  const products = docs.map((d) =>
    serializeProduct(d as unknown as Record<string, unknown>)
  );

  return (
    <AdminShell settings={settings} userEmail={session.user.email}>
      <AdminProductsClient initialProducts={products} />
    </AdminShell>
  );
}
