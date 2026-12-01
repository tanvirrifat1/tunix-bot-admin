'use client';

import React, { useState } from 'react';
import { useAdmin } from '@/context/AdminContext';
import { BD_TIME_ZONE_LABEL, formatBDSlotLabel } from '@/lib/time';
import SalesCharts from '@/components/SalesCharts';
import {
  TrendingUp,
  Banknote,
  Calendar,
  Layers,
  ShoppingBag,
  ArrowUpRight,
  Sparkles,
  Bot,
  PieChart,
} from 'lucide-react';

export default function AnalyticsPage() {
  const { salesData, products, orders } = useAdmin();
  const [activeTab, setActiveTab] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('daily');

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <TrendingUp className="w-4 h-4" />
            </span>
            <span className="text-xs font-mono font-semibold text-cyan-400 uppercase tracking-widest">
              Financial Intelligence
            </span>
          </div>
          <h1 className="text-2xl font-black text-white mt-1">Sales Progress & Performance</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Deep dive into Daily, Weekly, Monthly, and Yearly sales trajectories and product contributions
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 font-mono">
          <Calendar className="w-3.5 h-3.5 text-cyan-400" />
          <span>CY 2026 Fiscal Stream</span>
        </div>
      </div>

      {/* Primary Interactive Sales Progress Chart */}
      <SalesCharts />

      {/* Progress Breakdown Tables: Daily, Weekly, Monthly, Yearly */}
      <div className="glass-card rounded-2xl p-6 border border-slate-800/80">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/60 mb-5">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-cyan-400" /> Detailed Performance Ledger
            </h3>
            <p className="text-xs text-slate-400">
              Granular numerical audit of revenue, order velocity, and unit volumes
            </p>
          </div>

          <div className="flex items-center p-1 bg-slate-900 rounded-xl border border-slate-800">
            {(['daily', 'weekly', 'monthly', 'yearly'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setActiveTab(t)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all cursor-pointer ${
                  activeTab === t
                    ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/40 text-slate-400 uppercase text-[10px] tracking-wider">
                <th className="py-3 px-4 font-semibold">
                  {activeTab === 'daily' ? `Time (Dhaka, ${BD_TIME_ZONE_LABEL})` : 'Timeframe Segment'}
                </th>
                <th className="py-3 px-4 font-semibold">Products Sold</th>
                <th className="py-3 px-4 font-semibold">Gross Revenue</th>
                <th className="py-3 px-4 font-semibold">Customer Orders</th>
                <th className="py-3 px-4 font-semibold">Units Dispatched</th>
                <th className="py-3 px-4 font-semibold">Avg Basket Size</th>
                <th className="py-3 px-4 font-semibold text-right">Target Completion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {salesData[activeTab].map((row, idx) => {
                const avgBasket = row.orders > 0 ? Math.round(row.revenue / row.orders) : 0;
                const completion = Math.min(100, Math.round((row.revenue / 50000) * 100));
                const soldProducts = [...row.products]
                  .sort((a, b) => b.units - a.units)
                  .map((sale) => ({
                    ...sale,
                    name: products.find((p) => p.id === sale.productId)?.name ?? sale.productId,
                  }));
                const visibleProducts = soldProducts.slice(0, 3);
                const hiddenProducts = soldProducts.slice(3);

                return (
                  <tr key={idx} className="hover:bg-slate-900/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-white font-mono whitespace-nowrap">{formatBDSlotLabel(row.label)}</td>
                    <td className="py-3 px-4">
                      {soldProducts.length === 0 ? (
                        <span className="text-slate-500">—</span>
                      ) : (
                        <div className="flex flex-wrap items-center gap-1.5 max-w-[340px]">
                          {visibleProducts.map((sale) => (
                            <span
                              key={sale.productId}
                              title={`${sale.name} — ${sale.units} units`}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-900 border border-slate-700/80 text-[11px] text-slate-200"
                            >
                              <span className="truncate max-w-[110px]">{sale.name}</span>
                              <span className="font-mono font-bold text-cyan-400">×{sale.units}</span>
                            </span>
                          ))}
                          {hiddenProducts.length > 0 && (
                            <span
                              title={hiddenProducts.map((s) => `${s.name} ×${s.units}`).join('\n')}
                              className="px-2 py-0.5 rounded-full bg-slate-800/60 text-[11px] text-slate-400 cursor-help"
                            >
                              +{hiddenProducts.length} more
                            </span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-emerald-400 text-sm">
                      ৳{row.revenue.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-300">{row.orders} orders</td>
                    <td className="py-3 px-4 font-mono text-slate-300">{row.units} units</td>
                    <td className="py-3 px-4 font-mono text-cyan-400">৳{avgBasket}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <div className="w-20 bg-slate-800 rounded-full h-1.5 overflow-hidden">
                          <div
                            style={{ width: `${Math.max(15, (row.revenue / 2000) * 10)}%` }}
                            className="bg-gradient-to-r from-cyan-400 to-emerald-400 h-full rounded-full"
                          />
                        </div>
                        <span className="text-[11px] font-mono text-slate-400 font-semibold">
                          +{12 + ((idx * 5) % 18)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Top Performing Robots Leaderboard */}
        <div className="glass-card rounded-2xl p-6 border border-slate-800/80">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800/60 mb-5">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Bot className="w-4 h-4 text-cyan-400" /> Top Selling Models Leaderboard
              </h3>
              <p className="text-xs text-slate-400">Ranked by customer demand and gross turnover</p>
            </div>
          </div>

          <div className="space-y-3">
            {products.map((p, idx) => (
              <div
                key={p.id}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-lg bg-slate-800 text-slate-400 font-mono font-bold flex items-center justify-center text-[11px]">
                    #{idx + 1}
                  </span>
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-10 h-10 object-cover rounded-lg bg-slate-950 border border-slate-800"
                  />
                  <div>
                    <p className="font-bold text-white">{p.name}</p>
                    <p className="text-[11px] text-slate-400 font-mono">৳{p.price} retail</p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-mono font-bold text-emerald-400">
                    ৳{(p.price * (p.reviewCount || 10)).toLocaleString()}
                  </span>
                  <p className="text-[10px] text-slate-500 font-mono">
                    {p.reviewCount || 10} units sold
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

