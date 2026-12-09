import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { auth } from '@/auth';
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

  const [settings, tDash, tOrders, tCommon] = await Promise.all([
    getEffectiveShopSettings(),
    getTranslations('admin.dashboard'),
    getTranslations('admin.orders'),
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

  const [
    totalProducts,
    lowStockCount,
    lowStockProducts,
    newOrdersCount,
    totalCustomers,
    recentOrders,
  ] = await Promise.all([
    Product.countDocuments(),
    Product.countDocuments({ $expr: { $lte: ['$stockQty', '$lowStockThreshold'] } }),
    Product.find({ $expr: { $lte: ['$stockQty', '$lowStockThreshold'] } })
      .sort({ stockQty: 1 })
      .limit(8)
      .lean(),
    Order.countDocuments({ status: 'New' }),
    Customer.countDocuments(),
    Order.find().sort({ createdAt: -1 }).limit(6).lean(),
  ]);

  return (
    <AdminShell settings={settings} userEmail={session.user.email}>
      <Stack gap="xl">
        <PageHeader
          kicker={tDash('kicker')}
          title={tDash('title')}
          description={tDash('description')}
          actions={
            <Link href="/admin/products">
              <Button variant="primary" size="md">
                {tDash('manageProducts')}
              </Button>
            </Link>
          }
        />

        {/* KPI Grid */}
        <Grid cols={4} gap="md">
          <Card padding="md">
            <Stack gap="xs">
              <span className="text-xs text-muted">{tDash('kpiTotalDesigns')}</span>
              <span className="text-3xl font-semibold text-foreground tabular-nums">
                {totalProducts}
              </span>
            </Stack>
          </Card>
          <Card padding="md">
            <Stack gap="xs">
              <span className="text-xs text-muted">{tDash('kpiLowStock')}</span>
              <span className="text-3xl font-semibold text-warning tabular-nums">
                {lowStockCount}
              </span>
            </Stack>
          </Card>
          <Card padding="md">
            <Stack gap="xs">
              <span className="text-xs text-muted">{tDash('kpiNewOrders')}</span>
              <span className="text-3xl font-semibold text-primary tabular-nums">
                {newOrdersCount}
              </span>
            </Stack>
          </Card>
          <Card padding="md">
            <Stack gap="xs">
              <span className="text-xs text-muted">{tDash('kpiTotalCustomers')}</span>
              <span className="text-3xl font-semibold text-foreground tabular-nums">
                {totalCustomers}
              </span>
            </Stack>
          </Card>
        </Grid>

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
