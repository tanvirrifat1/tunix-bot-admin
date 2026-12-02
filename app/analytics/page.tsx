'use client';

import React from 'react';
import { useAdmin } from '@/context/AdminContext';
import SalesCharts from '@/components/SalesCharts';
import PerformanceLedger from '@/components/PerformanceLedger';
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
  const { products } = useAdmin();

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

      {/* Detailed Performance Ledger: Daily, Weekly, Monthly, Yearly */}
      <PerformanceLedger />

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

