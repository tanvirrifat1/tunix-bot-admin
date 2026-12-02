'use client';

import React, { useState } from 'react';
import { formatBDSlotLabel } from '@/lib/time';
import {
  useGetSalesProgressQuery,
  type SalesPeriod,
} from '@/redux/features/dashboard/dashboardApi';
import {
  TrendingUp,
  Banknote,
  ShoppingBag,
  Package,
  Sparkles,
  Loader2,
  AlertTriangle,
  RefreshCw,
  Receipt,
  ClipboardList,
} from 'lucide-react';

const MONTH_FORMAT = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'Asia/Dhaka' });
const YEAR_FORMAT = new Intl.DateTimeFormat('en-US', { year: 'numeric', timeZone: 'Asia/Dhaka' });

export default function SalesCharts() {
  const [period, setPeriod] = useState<SalesPeriod>('weekly');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const { data, isFetching, isError, refetch } = useGetSalesProgressQuery(period);
  // Hide the previous period's numbers while the newly selected one loads
  const sales = data?.period === period ? data : undefined;
  const isLoading = !sales && !isError;

  const chart = sales?.chart ?? [];
  const summary = sales?.summary;
  const maxAmount = Math.max(...chart.map((d) => d.amount ?? 0), 1);
  // Daily (24 bars) and monthly (28-31 bars) would crowd the x-axis, so label every Nth bar
  const labelStep = Math.ceil(chart.length / 12);
  const rangeStart = sales ? new Date(sales.range.from) : new Date();

  // Labels and descriptions
  const periodMeta = {
    daily: {
      title: 'Daily Sales Progress (Today, 24h)',
      subtitle: 'Hour-by-hour order volume and cash flow for today',
    },
    weekly: {
      title: 'Weekly Sales Progress (Last 7 Days)',
      subtitle: 'Day-by-day distribution of high-conversion robot purchases',
    },
    monthly: {
      title: 'Monthly Sales Progress (This Month)',
      subtitle: `Day-by-day revenue for ${MONTH_FORMAT.format(rangeStart)}`,
    },
    yearly: {
      title: 'Yearly Sales Progress (This Year)',
      subtitle: `Month-by-month revenue for ${YEAR_FORMAT.format(rangeStart)}`,
    },
  }[period];

  return (
    <div className="glass-card rounded-2xl p-5 lg:p-6 border border-slate-800/80 relative overflow-hidden">
      {/* Decorative background glows */}
      <div className="absolute -top-24 -right-24 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Bar: Title & Period Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800/60">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <TrendingUp className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                {periodMeta.title}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">{periodMeta.subtitle}</p>
            </div>
          </div>
        </div>

        {/* Tab Controls: Daily / Weekly / Monthly / Yearly */}
        <div className="flex items-center p-1 bg-slate-900/90 rounded-xl border border-slate-800 self-start sm:self-auto">
          {(['daily', 'weekly', 'monthly', 'yearly'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setPeriod(tab);
                setHoveredIndex(null);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all cursor-pointer ${
                period === tab
                  ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 shadow-md font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Metric Highlights for Selected Period */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 my-6">
        {[
          {
            label: 'Total Revenue',
            icon: Banknote,
            color: 'text-cyan-400',
            value: summary && `৳${summary.totalRevenue.toLocaleString()}`,
            hint: 'From delivered orders',
          },
          {
            label: 'Total Order Amount',
            icon: Receipt,
            color: 'text-teal-400',
            value: summary && `৳${summary.totalOrderAmount.toLocaleString()}`,
            hint: 'All orders placed',
          },
          {
            label: 'Total Orders',
            icon: ClipboardList,
            color: 'text-sky-400',
            value: summary && summary.totalOrders.toLocaleString(),
            hint: 'All statuses',
          },
          {
            label: 'Orders Count',
            icon: ShoppingBag,
            color: 'text-emerald-400',
            value: summary && summary.ordersCount.toLocaleString(),
            hint: 'Pending confirmation',
          },
          {
            label: 'Delivered Orders',
            icon: Package,
            color: 'text-indigo-400',
            value: summary && (summary.deliveredOrders ?? 0).toLocaleString(),
            hint: 'Successfully delivered',
          },
          {
            label: 'Avg Order Value',
            icon: Sparkles,
            color: 'text-amber-400',
            value: summary && `৳${Math.round(summary.avgOrderValue).toLocaleString()}`,
            hint: 'Per delivered order',
          },
        ].map(({ label, icon: Icon, color, value, hint }) => (
          <div key={label} className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/60 min-w-0">
            <span className="text-xs text-slate-400 flex items-center gap-1.5 truncate">
              <Icon className={`w-3.5 h-3.5 shrink-0 ${color}`} />
              {label}
            </span>
            <p className="text-xl font-black text-white mt-1 font-mono tracking-tight truncate">
              {value || <StatSpinner />}
            </p>
            <p className="text-[10px] text-slate-500 mt-0.5 truncate">{hint}</p>
          </div>
        ))}
      </div>

      {/* Interactive Bar & Chart Visualizer */}
      {isError && !sales ? (
        <div className="h-64 flex flex-col items-center justify-center gap-3 text-center">
          <AlertTriangle className="w-6 h-6 text-rose-400" />
          <p className="text-sm text-slate-300">Could not load sales data</p>
          <button
            onClick={() => refetch()}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      ) : isLoading ? (
        <div className="h-64 flex items-center justify-center">
          <Loader2 className="w-7 h-7 text-cyan-400 animate-spin" />
        </div>
      ) : (
      <div className={`pt-2 transition-opacity ${isFetching ? 'opacity-60' : ''}`}>
        <div className="h-64 flex items-end gap-2 sm:gap-3 px-2 border-b border-slate-800/60 relative">
          {/* Subtle horizontal grid lines */}
          <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-10">
            <div className="border-b border-white w-full" />
            <div className="border-b border-white w-full" />
            <div className="border-b border-white w-full" />
            <div className="border-b border-white w-full" />
          </div>

          {chart.map((item, index) => {
            // Empty slots get a thin stub so the bar is still hoverable
            const amount = item.amount ?? 0;
            const heightPercent =
              amount > 0 ? Math.max(4, Math.round((amount / maxAmount) * 100)) : 1.5;
            const isHovered = hoveredIndex === index;

            return (
              <div
                key={item.key}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                className="flex-1 flex flex-col items-center h-full justify-end group cursor-pointer relative"
              >
                {/* Floating Tooltip */}
                {isHovered && (
                  <div className="absolute bottom-full mb-3 z-20 px-3 py-2 bg-slate-900/95 border border-cyan-500/40 rounded-xl shadow-xl backdrop-blur-md text-center pointer-events-none whitespace-nowrap animate-in fade-in zoom-in-95">
                    <p className="text-[11px] font-bold text-cyan-300">{formatBDSlotLabel(item.label)}</p>
                    <p className="text-sm font-black text-white font-mono mt-0.5">
                      ৳{amount.toLocaleString()}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {item.orders} {item.orders === 1 ? 'Order' : 'Orders'}
                    </p>
                  </div>
                )}

                {/* Animated Bar with Cyber Gradient */}
                <div
                  style={{ height: `${heightPercent}%` }}
                  className={`w-full rounded-t-lg transition-all duration-300 relative overflow-hidden ${
                    isHovered
                      ? 'bg-gradient-to-t from-cyan-500 to-emerald-400 shadow-lg shadow-cyan-500/30 ring-1 ring-cyan-300'
                      : 'bg-gradient-to-t from-cyan-950/80 via-slate-800 to-cyan-500/60 hover:from-cyan-900 hover:to-cyan-400'
                  }`}
                >
                  <div className="absolute top-0 inset-x-0 h-1 bg-cyan-300 opacity-80" />
                </div>
              </div>
            );
          })}
        </div>

        {/* X-axis labels */}
        <div className="flex gap-2 sm:gap-3 px-2 pt-2.5">
          {chart.map((item, index) => (
            <div
              key={item.key}
              className={`flex-1 text-center text-[10px] sm:text-xs truncate transition-colors ${
                hoveredIndex === index ? 'text-cyan-400 font-bold' : 'text-slate-400'
              }`}
            >
              {index % labelStep === 0 || hoveredIndex === index ? formatBDSlotLabel(item.label) : ' '}
            </div>
          ))}
        </div>
      </div>
      )}
    </div>
  );
}


function StatSpinner() {
  return <Loader2 className="w-5 h-5 my-0.5 text-slate-500 animate-spin" />;
}
