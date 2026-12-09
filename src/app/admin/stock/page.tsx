import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { auth } from '@/auth';
import { AdminShell } from '@/components/admin/AdminShell';
import { AdminStockClient } from '@/components/admin/AdminStockClient';
import { DatabaseSetupBanner } from '@/components/ui/States';
import { serializeProduct } from '@/lib/catalog';
import { connectDB, isDatabaseConfigured } from '@/lib/db';
import { getEffectiveShopSettings } from '@/lib/settings';
import { Product } from '@/models/Product';
import { StockLog } from '@/models/StockLog';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const tMeta = await getTranslations('meta');
  return {
    title: tMeta('adminStockTitle'),
    robots: { index: false, follow: false },
  };
}

export default async function AdminStockPage() {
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
  const [productDocs, logDocs] = await Promise.all([
    Product.find().sort({ stockQty: 1, designNumber: 1 }).limit(200).lean(),
    StockLog.find().sort({ createdAt: -1 }).limit(80).lean(),
  ]);

  const products = productDocs.map((d) =>
    serializeProduct(d as unknown as Record<string, unknown>)
  );
  const logs = logDocs.map((log) => ({
    id: log._id.toString(),
    productId: log.productId.toString(),
    designNumber: log.designNumber,
    productName: log.productName,
    change: log.change,
    previousQty: log.previousQty,
    newQty: log.newQty,
    reason: log.reason,
    note: log.note ?? '',
    actorEmail: log.actorEmail ?? 'admin',
    createdAt: log.createdAt ? new Date(log.createdAt).toISOString() : new Date().toISOString(),
  }));

  return (
    <AdminShell settings={settings} userEmail={session.user.email}>
      <AdminStockClient initialProducts={products} initialLogs={logs} />
    </AdminShell>
  );
}
