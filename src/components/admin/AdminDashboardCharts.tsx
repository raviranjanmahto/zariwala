'use client';

import React from 'react';
import { formatINR } from '@/lib/whatsapp';

export interface OrderStatusStat {
  status: string;
  label: string;
  count: number;
  amount: number;
}

export interface CategoryStat {
  slug: string;
  label: string;
  count: number;
  stock: number;
}

export interface DailyOrderStat {
  dateLabel: string;
  count: number;
  amount: number;
}

export interface StockHealthStat {
  healthy: number;
  lowStock: number;
  outOfStock: number;
}

const STATUS_COLOR_CLASS: Record<string, string> = {
  New: 'text-warning',
  Confirmed: 'text-primary',
  Dispatched: 'text-accent',
  Done: 'text-success',
};

const STATUS_DOT_CLASS: Record<string, string> = {
  New: 'bg-warning',
  Confirmed: 'bg-primary',
  Dispatched: 'bg-accent',
  Done: 'bg-success',
};

export function AdminDashboardCharts({
  orderStats,
  categoryStats,
  dailyOrders,
  stockHealth,
  totalRevenue,
  totalOrders,
  ordersTitle,
  catalogTitle,
}: {
  orderStats: OrderStatusStat[];
  categoryStats: CategoryStat[];
  dailyOrders: DailyOrderStat[];
  stockHealth: StockHealthStat;
  totalRevenue: number;
  totalOrders: number;
  ordersTitle: string;
  catalogTitle: string;
}) {
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  let cumulativeOffset = 0;

  const maxCategoryCount = Math.max(1, ...categoryStats.map((c) => c.count));
  const maxDailyCount = Math.max(1, ...dailyOrders.map((d) => d.count));
  const totalStockProducts = Math.max(
    1,
    stockHealth.healthy + stockHealth.lowStock + stockHealth.outOfStock
  );

  const trendPoints = dailyOrders
    .map((d, idx) => {
      const x = dailyOrders.length > 1 ? (idx / (dailyOrders.length - 1)) * 100 : 50;
      const y = 36 - (d.count / maxDailyCount) * 28;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const areaPoints = `0,40 ${trendPoints} 100,40`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
      {/* 1. Order Pipeline Donut Chart */}
      <div className="p-5 border border-border rounded-theme-sm bg-surface flex flex-col gap-5">
        <div className="flex items-baseline justify-between gap-3 pb-3 border-b border-border">
          <h3 className="font-heading text-lg font-medium text-foreground">{ordersTitle}</h3>
          <span className="text-xs font-semibold text-foreground tabular-nums">
            {formatINR(totalRevenue)}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="relative h-32 w-32 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                strokeWidth="12"
                className="stroke-surface-alt"
              />
              {totalOrders > 0
                ? orderStats.map((stat) => {
                    if (stat.count === 0) return null;
                    const fraction = stat.count / totalOrders;
                    const dash = fraction * circumference;
                    const offset = -cumulativeOffset;
                    cumulativeOffset += dash;
                    return (
                      <circle
                        key={stat.status}
                        cx="50"
                        cy="50"
                        r={radius}
                        fill="none"
                        strokeWidth="12"
                        stroke="currentColor"
                        strokeDasharray={`${dash} ${circumference}`}
                        strokeDashoffset={offset}
                        className={STATUS_COLOR_CLASS[stat.status] || 'text-primary'}
                      />
                    );
                  })
                : null}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-heading text-2xl font-medium text-foreground tabular-nums">
                {totalOrders}
              </span>
              <span className="type-eyebrow text-muted">Total</span>
            </div>
          </div>

          <div className="flex-1 w-full flex flex-col gap-2.5">
            {orderStats.map((stat) => {
              const pct = totalOrders > 0 ? Math.round((stat.count / totalOrders) * 100) : 0;
              return (
                <div key={stat.status} className="flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                        STATUS_DOT_CLASS[stat.status] || 'bg-primary'
                      }`}
                    />
                    <span className="text-foreground font-medium truncate">{stat.label}</span>
                  </div>
                  <div className="flex items-center gap-3 tabular-nums shrink-0">
                    <span className="text-muted">{pct}%</span>
                    <span className="font-semibold text-foreground w-6 text-right">
                      {stat.count}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Collection Inventory Bar Chart */}
      <div className="p-5 border border-border rounded-theme-sm bg-surface flex flex-col gap-4">
        <div className="flex items-baseline justify-between gap-3 pb-3 border-b border-border">
          <h3 className="font-heading text-lg font-medium text-foreground">{catalogTitle}</h3>
          <span className="type-eyebrow text-muted tabular-nums">
            {categoryStats.length} Collections
          </span>
        </div>

        <div className="flex flex-col gap-3">
          {categoryStats.map((cat) => {
            const widthPct = Math.max(4, Math.round((cat.count / maxCategoryCount) * 100));
            return (
              <div key={cat.slug} className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-foreground font-medium truncate">{cat.label}</span>
                  <span className="text-muted tabular-nums shrink-0">
                    {cat.count} · {cat.stock} pcs
                  </span>
                </div>
                <svg
                  viewBox="0 0 100 4"
                  preserveAspectRatio="none"
                  className="w-full h-1.5 rounded-full overflow-hidden bg-surface-alt"
                  aria-hidden="true"
                >
                  <rect
                    x="0"
                    y="0"
                    width={widthPct}
                    height="4"
                    className="fill-primary"
                  />
                </svg>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. 7-Day Order Trend Line Chart */}
      <div className="p-5 border border-border rounded-theme-sm bg-surface flex flex-col gap-4">
        <div className="flex items-baseline justify-between gap-3 pb-3 border-b border-border">
          <h3 className="font-heading text-lg font-medium text-foreground">
            7-Day Order Trend
          </h3>
          <span className="type-eyebrow text-muted tabular-nums">
            {dailyOrders.reduce((sum, d) => sum + d.count, 0)} Orders
          </span>
        </div>

        <svg viewBox="0 0 100 42" className="w-full h-24 overflow-visible" aria-hidden="true">
          <polygon points={areaPoints} className="fill-primary/10" />
          <polyline
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={trendPoints}
            className="text-primary"
          />
          {dailyOrders.map((d, idx) => {
            const x = dailyOrders.length > 1 ? (idx / (dailyOrders.length - 1)) * 100 : 50;
            const y = 36 - (d.count / maxDailyCount) * 28;
            return (
              <circle
                key={d.dateLabel}
                cx={x}
                cy={y}
                r="2"
                className="fill-primary"
              />
            );
          })}
        </svg>

        <div className="grid grid-cols-7 gap-1 text-center">
          {dailyOrders.map((d) => (
            <div key={d.dateLabel} className="flex flex-col gap-0.5 tabular-nums">
              <span className="text-xs font-semibold text-foreground">{d.count}</span>
              <span className="text-xs text-muted truncate">{d.dateLabel}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Stock Health Breakdown */}
      <div className="p-5 border border-border rounded-theme-sm bg-surface flex flex-col justify-between gap-4">
        <div className="flex items-baseline justify-between gap-3 pb-3 border-b border-border">
          <h3 className="font-heading text-lg font-medium text-foreground">
            Stock Health
          </h3>
          <span className="type-eyebrow text-muted tabular-nums">
            {totalStockProducts} SKUs
          </span>
        </div>

        <svg
          viewBox="0 0 100 6"
          preserveAspectRatio="none"
          className="w-full h-3 rounded-full overflow-hidden bg-surface-alt"
          aria-hidden="true"
        >
          <rect
            x="0"
            y="0"
            width={(stockHealth.healthy / totalStockProducts) * 100}
            height="6"
            className="fill-success"
          />
          <rect
            x={(stockHealth.healthy / totalStockProducts) * 100}
            y="0"
            width={(stockHealth.lowStock / totalStockProducts) * 100}
            height="6"
            className="fill-warning"
          />
          <rect
            x={((stockHealth.healthy + stockHealth.lowStock) / totalStockProducts) * 100}
            y="0"
            width={(stockHealth.outOfStock / totalStockProducts) * 100}
            height="6"
            className="fill-danger"
          />
        </svg>

        <div className="grid grid-cols-3 gap-3 pt-1">
          <div className="p-3 rounded-theme-sm border border-border bg-surface-alt/50">
            <div className="flex items-center gap-1.5 text-xs text-muted">
              <span className="h-2 w-2 rounded-full bg-success" />
              <span>Healthy</span>
            </div>
            <p className="mt-1 font-heading text-xl font-medium text-foreground tabular-nums">
              {stockHealth.healthy}
            </p>
          </div>
          <div className="p-3 rounded-theme-sm border border-border bg-surface-alt/50">
            <div className="flex items-center gap-1.5 text-xs text-muted">
              <span className="h-2 w-2 rounded-full bg-warning" />
              <span>Low</span>
            </div>
            <p className="mt-1 font-heading text-xl font-medium text-warning tabular-nums">
              {stockHealth.lowStock}
            </p>
          </div>
          <div className="p-3 rounded-theme-sm border border-border bg-surface-alt/50">
            <div className="flex items-center gap-1.5 text-xs text-muted">
              <span className="h-2 w-2 rounded-full bg-danger" />
              <span>Empty</span>
            </div>
            <p className="mt-1 font-heading text-xl font-medium text-danger tabular-nums">
              {stockHealth.outOfStock}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
