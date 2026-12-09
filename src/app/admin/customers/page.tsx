import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { auth } from '@/auth';
import { AdminCustomersClient } from '@/components/admin/AdminCustomersClient';
import { AdminShell } from '@/components/admin/AdminShell';
import { DatabaseSetupBanner } from '@/components/ui/States';
import { connectDB, isDatabaseConfigured } from '@/lib/db';
import { getEffectiveShopSettings } from '@/lib/settings';
import type { SerializedCustomer } from '@/lib/types';
import { Customer } from '@/models/Customer';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const tMeta = await getTranslations('meta');
  return {
    title: tMeta('adminCustomersTitle'),
    robots: { index: false, follow: false },
  };
}

export default async function AdminCustomersPage() {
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
  const docs = await Customer.find().sort({ lastOrderAt: -1 }).limit(200).lean();
  const customers: SerializedCustomer[] = docs.map((c) => ({
    id: c._id.toString(),
    name: c.name,
    city: c.city,
    phone: c.phone ?? '',
    businessName: c.businessName ?? '',
    totalOrders: c.totalOrders ?? 0,
    totalSpent: c.totalSpent ?? 0,
    lastOrderAt: c.lastOrderAt ? new Date(c.lastOrderAt).toISOString() : new Date().toISOString(),
    notes: c.notes ?? '',
  }));

  return (
    <AdminShell settings={settings} userEmail={session.user.email}>
      <AdminCustomersClient initialCustomers={customers} />
    </AdminShell>
  );
}
