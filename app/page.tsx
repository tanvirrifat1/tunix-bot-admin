'use client';

import React from 'react';
import Link from 'next/link';
import SalesCharts from '@/components/SalesCharts';
import { formatBDDateTime } from '@/lib/time';
import type { OrderStatus, PaymentStatus } from '@/lib/types';
import {
  useGetDashboardOverviewQuery,
  useGetRecentOrdersQuery,
  type DashboardOverview,
} from '@/redux/features/dashboard/dashboardApi';
import {
  Banknote,
  ShoppingBag,
  Package,
  Layers,
  TrendingUp,
  Clock,
  ExternalLink,
  ChevronRight,
  Radio,
  Eye,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Loader2,
  type LucideIcon,
} from 'lucide-react';

interface KpiCard {
  key: keyof DashboardOverview;
  label: string;
  value: (o: DashboardOverview) => string | number;
  suffix?: string;
  Icon: LucideIcon;
  accent: { glow: string; icon: string };
}

const KPI_CARDS: KpiCard[] = [
  {
    key: 'totalRevenue',
    label: 'Total Store Revenue',
    value: (o) => `৳${o.totalRevenue.toLocaleString()}`,
    Icon: Banknote,
    accent: { glow: 'bg-cyan-500/10', icon: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' },
  },
  {
    key: 'totalOrders',
    label: 'Total Customer Orders',
    value: (o) => o.totalOrders.toLocaleString(),
    Icon: ShoppingBag,
    accent: { glow: 'bg-emerald-500/10', icon: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  },
  {
    key: 'paidOrders',
    label: 'Paid Orders',
    value: (o) => o.paidOrders.toLocaleString(),
    suffix: 'Payment Received',
    Icon: CheckCircle2,
    accent: { glow: 'bg-teal-500/10', icon: 'bg-teal-500/10 text-teal-400 border-teal-500/20' },
  },
  {
    key: 'pendingOrders',
    label: 'Pending Orders',
    value: (o) => o.pendingOrders.toLocaleString(),
    suffix: 'Awaiting Action',
    Icon: Clock,
    accent: { glow: 'bg-amber-500/10', icon: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  },
  {
    key: 'totalProducts',
    label: 'Robot Models',
    value: (o) => o.totalProducts.toLocaleString(),
    suffix: 'Active',
    Icon: Package,
    accent: { glow: 'bg-indigo-500/10', icon: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' },
  },
  {
    key: 'totalFeatures',
    label: 'CMS & Features',
    value: (o) => o.totalFeatures.toLocaleString(),
    suffix: 'Landing Cards',
    Icon: Sparkles,
    accent: { glow: 'bg-purple-500/10', icon: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
  },
];

const DEFAULT_BADGE = 'bg-slate-800 text-slate-300 border-slate-700';

const STATUS_BADGE: Record<OrderStatus, string> = {
  'Pending Confirmation': 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Processing: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  Shipped: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  Delivered: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Cancelled: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};

const PAYMENT_BADGE: Record<PaymentStatus, string> = {
  Unpaid: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
  Paid: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Refunded: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
};

function Badge({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border whitespace-nowrap ${className}`}>
      {children}
    </span>
  );
}

export default function DashboardPage() {
  const { data: overview, isLoading, isError, refetch } = useGetDashboardOverviewQuery();
  const {
    data: recentOrders = [],
    isLoading: recentLoading,
    isError: recentError,
    refetch: refetchRecent,
  } = useGetRecentOrdersQuery();

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Welcome & Status Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-800/60">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-mono font-semibold text-emerald-400 uppercase tracking-widest">
              Control Hub Online • Ready
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white mt-1 tracking-tight">
            Zovion Tech Mission Control
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Real-time management for robot models, customer dispatches, landing page CMS, and sales metrics.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto">
          <a
            href="http://localhost:3000"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-white text-xs font-semibold transition-all group"
          >
            <ExternalLink className="w-3.5 h-3.5 text-cyan-400 group-hover:scale-110 transition-transform" />
            <span>Open Website</span>
          </a>
        </div>
      </div>

      {/* KPI Cards Row */}
      {isError ? (
        <div className="glass-card rounded-2xl p-5 border border-rose-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="p-2 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
              <AlertTriangle className="w-4 h-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-white">Could not load dashboard overview</p>
              <p className="text-xs text-slate-400">Check that the API server is running and reachable.</p>
            </div>
          </div>
          <button
            onClick={() => refetch()}
            className="self-start sm:self-auto flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {KPI_CARDS.map(({ key, label, value, suffix, Icon, accent }) => (
            <div
              key={key}
              className="glass-card rounded-2xl p-5 border border-slate-800 relative overflow-hidden group"
            >
              <div
                className={`absolute top-0 right-0 w-24 h-24 ${accent.glow} rounded-bl-full pointer-events-none transition-transform group-hover:scale-110`}
              />
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">{label}</span>
                <span className={`p-2 rounded-xl ${accent.icon} border`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              {isLoading || !overview ? (
                <div className="h-8 lg:h-9 mt-3 flex items-center">
                  <Loader2 className="w-6 h-6 text-slate-500 animate-spin" />
                </div>
              ) : (
                <p className="text-2xl lg:text-3xl font-black text-white mt-3 font-mono tracking-tight">
                  {value(overview)}
                  {suffix && (
                    <span className="ml-2 text-xs text-slate-400 font-normal">{suffix}</span>
                  )}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Daily, Weekly, Monthly, Yearly Sales Progress Section */}
      <section>
        <SalesCharts />
      </section>

      {/* Recent Orders */}
      <div className="grid grid-cols-1 gap-6">
        {/* Recent Orders */}
        <div className="glass-card rounded-2xl p-5 lg:p-6 border border-slate-800">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800/60 mb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-cyan-400" /> Recent Customer Orders
              </h3>
              <p className="text-xs text-slate-400">Live order confirmations and delivery status</p>
            </div>
            <Link
              href="/orders"
              className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition-colors"
            >
              View All Orders <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentError ? (
            <div className="py-10 flex flex-col items-center justify-center gap-3 text-center">
              <AlertTriangle className="w-6 h-6 text-rose-400" />
              <p className="text-sm text-slate-300">Could not load recent orders</p>
              <button
                onClick={() => refetchRecent()}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Retry
              </button>
            </div>
          ) : recentLoading ? (
            <div className="py-10 flex items-center justify-center">
              <Loader2 className="w-6 h-6 text-cyan-400 animate-spin" />
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="py-10 flex flex-col items-center justify-center gap-2 text-center">
              <ShoppingBag className="w-6 h-6 text-slate-600" />
              <p className="text-sm text-slate-400">No orders yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider">
                    <th className="pb-3 pr-4 font-semibold">Order</th>
                    <th className="pb-3 pr-4 font-semibold">Customer</th>
                    <th className="pb-3 pr-4 font-semibold">Robots</th>
                    <th className="pb-3 pr-4 font-semibold">Total</th>
                    <th className="pb-3 pr-4 font-semibold">Status</th>
                    <th className="pb-3 pr-4 font-semibold">Payment</th>
                    <th className="pb-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {recentOrders.map((order) => (
                    <tr key={order._id} className="hover:bg-slate-900/40 transition-colors">
                      <td className="py-3 pr-4">
                        <div className="font-mono font-bold text-slate-200 whitespace-nowrap">
                          {order.orderNumber}
                        </div>
                        <div className="text-[11px] text-slate-500 whitespace-nowrap">
                          {formatBDDateTime(order.createdAt)}
                        </div>
                      </td>
                      <td className="py-3 pr-4">
                        <div className="font-semibold text-white">{order.customer.fullName}</div>
                        <div className="text-[11px] text-slate-400 font-mono">{order.customer.phone}</div>
                      </td>
                      <td className="py-3 pr-4 text-slate-300">
                        {order.items.length > 0
                          ? order.items.map((i) => (
                              <div key={i.productId}>
                                {i.name}
                                {i.quantity > 1 && (
                                  <span className="ml-1 text-slate-500 font-mono">×{i.quantity}</span>
                                )}
                              </div>
                            ))
                          : order.robots}
                      </td>
                      <td className="py-3 pr-4 font-mono font-bold text-emerald-400 whitespace-nowrap">
                        ৳{order.totalAmount.toLocaleString()}
                      </td>
                      <td className="py-3 pr-4">
                        <Badge className={STATUS_BADGE[order.status] ?? DEFAULT_BADGE}>
                          {order.status === 'Pending Confirmation' ? 'Pending' : order.status}
                        </Badge>
                      </td>
                      <td className="py-3 pr-4">
                        <Badge className={PAYMENT_BADGE[order.paymentStatus] ?? DEFAULT_BADGE}>
                          {order.paymentStatus}
                        </Badge>
                      </td>
                      <td className="py-3 text-right">
                        <Link
                          href="/orders"
                          className="inline-block px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold border border-slate-700 transition-colors"
                        >
                          Details
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
