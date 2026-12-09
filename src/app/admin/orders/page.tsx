import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { auth } from '@/auth';
import { AdminOrdersClient } from '@/components/admin/AdminOrdersClient';
import { AdminShell } from '@/components/admin/AdminShell';
import { DatabaseSetupBanner } from '@/components/ui/States';
import { connectDB, isDatabaseConfigured } from '@/lib/db';
import { getEffectiveShopSettings } from '@/lib/settings';
import type { OrderStatus, SerializedOrder } from '@/lib/types';
import { Order } from '@/models/Order';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const tMeta = await getTranslations('meta');
  return {
    title: tMeta('adminOrdersTitle'),
    robots: { index: false, follow: false },
  };
}

export default async function AdminOrdersPage() {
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
  const docs = await Order.find().sort({ createdAt: -1 }).limit(100).lean();
  const orders: SerializedOrder[] = docs.map((order) => ({
    id: order._id.toString(),
    orderNumber: order.orderNumber,
    customerName: order.customerName,
    customerCity: order.customerCity,
    customerPhone: order.customerPhone ?? '',
    businessName: order.businessName ?? '',
    brokerName: order.brokerName ?? '',
    note: order.note ?? '',
    items: order.items.map((item) => ({
      productId: item.productId.toString(),
      designNumber: item.designNumber,
      name: item.name,
      color: item.color ?? '',
      soldAs: item.soldAs,
      pricingTier: item.pricingTier,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      lineTotal: item.lineTotal,
    })),
    totalAmount: order.totalAmount,
    status: order.status as OrderStatus,
    whatsappMessage: order.whatsappMessage ?? '',
    createdAt: order.createdAt ? new Date(order.createdAt).toISOString() : new Date().toISOString(),
  }));

  return (
    <AdminShell settings={settings} userEmail={session.user.email}>
      <AdminOrdersClient initialOrders={orders} />
    </AdminShell>
  );
}
