import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { auth } from '@/auth';
import { shopConfig } from '@/config/shop.config';
import { AdminDashboardCharts } from '@/components/admin/AdminDashboardCharts';
import { AdminShell } from '@/components/admin/AdminShell';
import { Card, Grid, PageHeader, Stack } from '@/components/layout/primitives';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DatabaseSetupBanner, EmptyState } from '@/components/ui/States';
import { connectDB, isDatabaseConfigured } from '@/lib/db';
import { getEffectiveShopSettings } from '@/lib/settings';
import { formatINR } from '@/lib/whatsapp';
import { Customer } from '@/models/Customer';
import { Order } from '@/models/Order';
import { Product } from '@/models/Product';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const tMeta = await getTranslations('meta');
  return {
    title: tMeta('adminDashboardTitle'),
    robots: { index: false, follow: false },
  };
}

export default async function AdminDashboardPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/admin/login');
  }

  const [settings, tDash, tOrders, tCat, tCommon] = await Promise.all([
    getEffectiveShopSettings(),
    getTranslations('admin.dashboard'),
    getTranslations('admin.orders'),
    getTranslations('categories'),
    getTranslations('common'),
  ]);

  const statusLabel = (status: string) => {
    switch (status) {
      case 'Confirmed':
        return tOrders('statusConfirmed');
      case 'Dispatched':
        return tOrders('statusDispatched');
      case 'Done':
        return tOrders('statusDone');
      default:
        return tOrders('statusNew');
    }
  };

  if (!isDatabaseConfigured()) {
    return (
      <AdminShell settings={settings} userEmail={session.user.email}>
        <Stack gap="lg">
          <PageHeader title={tDash('title')} description={tDash('description')} />
          <DatabaseSetupBanner
            title={tDash('dbNotConnectedTitle')}
            description={tDash('dbNotConnectedDesc')}
            designSystemLabel={tCommon('viewDesignSystem')}
          />
        </Stack>
      </AdminShell>
    );
  }

  await connectDB();

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const [
    totalProducts,
    lowStockCount,
    outOfStockCount,
    lowStockProducts,
    newOrdersCount,
    totalCustomers,
    recentOrders,
    orderAgg,
    categoryAgg,
    dailyOrderAgg,
  ] = await Promise.all([
    Product.countDocuments(),
    Product.countDocuments({
      stockQty: { $gt: 0 },
      $expr: { $lte: ['$stockQty', '$lowStockThreshold'] },
    }),
    Product.countDocuments({ stockQty: { $lte: 0 } }),
    Product.find({ $expr: { $lte: ['$stockQty', '$lowStockThreshold'] } })
      .sort({ stockQty: 1 })
      .limit(8)
      .lean(),
    Order.countDocuments({ status: 'New' }),
    Customer.countDocuments(),
    Order.find().sort({ createdAt: -1 }).limit(6).lean(),
    Order.aggregate<{ _id: string; count: number; amount: number }>([
      { $group: { _id: '$status', count: { $sum: 1 }, amount: { $sum: '$totalAmount' } } },
    ]),
    Product.aggregate<{ _id: string; count: number; stock: number }>([
      { $group: { _id: '$category', count: { $sum: 1 }, stock: { $sum: '$stockQty' } } },
    ]),
    Order.aggregate<{ _id: string; count: number; amount: number }>([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
          amount: { $sum: '$totalAmount' },
        },
      },
    ]),
  ]);

  const dailyMap = new Map(dailyOrderAgg.map((d) => [d._id, d]));
  const dailyOrders = Array.from({ length: 7 }, (_, idx) => {
    const dt = new Date(sevenDaysAgo);
    dt.setDate(sevenDaysAgo.getDate() + idx);
    const key = dt.toISOString().slice(0, 10);
    const label = dt.toLocaleDateString('en-IN', { weekday: 'short' });
    return {
      dateLabel: label,
      count: dailyMap.get(key)?.count ?? 0,
      amount: dailyMap.get(key)?.amount ?? 0,
    };
  });

  const stockHealth = {
    healthy: Math.max(0, totalProducts - lowStockCount - outOfStockCount),
    lowStock: lowStockCount,
    outOfStock: outOfStockCount,
  };

  const orderStatMap = new Map(orderAgg.map((o) => [o._id, o]));
  const orderStats = (['New', 'Confirmed', 'Dispatched', 'Done'] as const).map((status) => ({
    status,
    label: statusLabel(status),
    count: orderStatMap.get(status)?.count ?? 0,
    amount: orderStatMap.get(status)?.amount ?? 0,
  }));
  const totalOrdersCount = orderStats.reduce((sum, s) => sum + s.count, 0);
  const totalRevenue = orderStats.reduce((sum, s) => sum + s.amount, 0);

  const catStatMap = new Map(categoryAgg.map((c) => [c._id, c]));
  const categoryStats = shopConfig.categories.map((cat) => ({
    slug: cat.slug,
    label: tCat.has(`${cat.slug}.name`) ? tCat(`${cat.slug}.name`) : cat.name,
    count: catStatMap.get(cat.slug)?.count ?? 0,
    stock: catStatMap.get(cat.slug)?.stock ?? 0,
  }));

  return (
    <AdminShell settings={settings} userEmail={session.user.email}>
      <Stack gap="lg">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-border">
          <div className="flex flex-col gap-1">
            <p className="type-eyebrow text-accent">{tDash('kicker')}</p>
            <h1 className="type-h2 text-foreground">{tDash('title')}</h1>
            <p className="text-sm text-muted">{tDash('description')}</p>
          </div>
          <Link href="/admin/products" className="shrink-0">
            <Button variant="primary" size="sm">
              {tDash('manageProducts')}
            </Button>
          </Link>
        </div>

        {/* Clickable 2x2 / 4-Col KPI Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          <Link
            href="/admin/products"
            className="p-4 md:p-5 border border-border rounded-theme-sm bg-surface hover:border-primary/40 transition-colors flex flex-col gap-1.5"
          >
            <span className="type-eyebrow text-muted">{tDash('kpiTotalDesigns')}</span>
            <span className="font-heading text-2xl md:text-3xl font-medium text-foreground tabular-nums">
              {totalProducts}
            </span>
          </Link>
          <Link
            href="/admin/stock"
            className="p-4 md:p-5 border border-border rounded-theme-sm bg-surface hover:border-primary/40 transition-colors flex flex-col gap-1.5"
          >
            <span className="type-eyebrow text-muted">{tDash('kpiLowStock')}</span>
            <span className="font-heading text-2xl md:text-3xl font-medium text-warning tabular-nums">
              {lowStockCount}
            </span>
          </Link>
          <Link
            href="/admin/orders"
            className="p-4 md:p-5 border border-border rounded-theme-sm bg-surface hover:border-primary/40 transition-colors flex flex-col gap-1.5"
          >
            <span className="type-eyebrow text-muted">{tDash('kpiNewOrders')}</span>
            <span className="font-heading text-2xl md:text-3xl font-medium text-primary tabular-nums">
              {newOrdersCount}
            </span>
          </Link>
          <Link
            href="/admin/customers"
            className="p-4 md:p-5 border border-border rounded-theme-sm bg-surface hover:border-primary/40 transition-colors flex flex-col gap-1.5"
          >
            <span className="type-eyebrow text-muted">{tDash('kpiTotalCustomers')}</span>
            <span className="font-heading text-2xl md:text-3xl font-medium text-foreground tabular-nums">
              {totalCustomers}
            </span>
          </Link>
        </div>

        <AdminDashboardCharts
          orderStats={orderStats}
          categoryStats={categoryStats}
          dailyOrders={dailyOrders}
          stockHealth={stockHealth}
          totalRevenue={totalRevenue}
          totalOrders={totalOrdersCount}
          ordersTitle={tDash('recentOrdersTitle')}
          catalogTitle={tDash('kpiTotalDesigns')}
        />

        <Grid cols={2} gap="lg">
          {/* Low Stock Watchlist */}
          <Card padding="md">
            <Stack gap="md">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-border">
                <h3>{tDash('lowStockTitle')}</h3>
                <Link
                  href="/admin/stock"
                  className="text-xs font-medium text-primary inline-flex items-center gap-1 hover:underline"
                >
                  <span>{tDash('stockManagerLink')}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              {lowStockProducts.length === 0 ? (
                <p className="text-sm text-muted py-4">{tDash('allStockHealthy')}</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead>
                      <tr className="border-b border-border text-xs text-muted">
                        <th className="py-2 pr-3 font-medium">{tDash('colDesign')}</th>
                        <th className="py-2 pr-3 font-medium">{tDash('colProduct')}</th>
                        <th className="py-2 text-right font-medium">{tDash('colStock')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lowStockProducts.map((item) => (
                        <tr
                          key={item._id.toString()}
                          className="border-b border-border last:border-b-0"
                        >
                          <td className="py-3 pr-3 font-medium tabular-nums whitespace-nowrap">
                            {item.designNumber}
                          </td>
                          <td className="py-3 pr-3 text-muted truncate max-w-36 sm:max-w-xs">
                            {item.name}
                          </td>
                          <td className="py-3 text-right whitespace-nowrap">
                            <Badge tone={item.stockQty === 0 ? 'danger' : 'warning'}>
                              {item.stockQty === 0
                                ? tDash('outOfStock')
                                : tDash('leftCount', { count: item.stockQty })}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Stack>
          </Card>

          {/* Recent Orders */}
          <Card padding="md">
            <Stack gap="md">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-border">
                <h3>{tDash('recentOrdersTitle')}</h3>
                <Link
                  href="/admin/orders"
                  className="text-xs font-medium text-primary inline-flex items-center gap-1 hover:underline"
                >
                  <span>{tDash('allOrdersLink')}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              {recentOrders.length === 0 ? (
                <EmptyState
                  title={tDash('noOrdersTitle')}
                  description={tDash('noOrdersDesc')}
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead>
                      <tr className="border-b border-border text-xs text-muted">
                        <th className="py-2 pr-3 font-medium">{tDash('colRef')}</th>
                        <th className="py-2 pr-3 font-medium">{tDash('colBuyer')}</th>
                        <th className="py-2 pr-3 font-medium">{tDash('colStatus')}</th>
                        <th className="py-2 text-right font-medium">{tDash('colTotal')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentOrders.map((order) => (
                        <tr
                          key={order._id.toString()}
                          className="border-b border-border last:border-b-0"
                        >
                          <td className="py-3 pr-3 font-medium tabular-nums">
                            {order.orderNumber}
                          </td>
                          <td className="py-3 pr-3 text-muted">
                            {order.customerName} · {order.customerCity}
                          </td>
                          <td className="py-3 pr-3">
                            <Badge
                              tone={
                                order.status === 'Done'
                                  ? 'success'
                                  : order.status === 'Dispatched'
                                    ? 'accent'
                                    : order.status === 'Confirmed'
                                      ? 'primary'
                                      : 'warning'
                              }
                            >
                              {statusLabel(order.status)}
                            </Badge>
                          </td>
                          <td className="py-3 text-right font-semibold tabular-nums">
                            {formatINR(order.totalAmount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Stack>
          </Card>
        </Grid>
      </Stack>
    </AdminShell>
  );
}
