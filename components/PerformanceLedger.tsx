'use client';

import React, { useState } from 'react';
import { BD_TIME_ZONE_LABEL } from '@/lib/time';
import {
  useGetPerformanceLedgerQuery,
  type SalesPeriod,
} from '@/redux/features/dashboard/dashboardApi';
import { Calendar, Loader2, AlertTriangle, RefreshCw } from 'lucide-react';

const PERIODS = ['daily', 'weekly', 'monthly', 'yearly'] as const;

export default function PerformanceLedger() {
  const [period, setPeriod] = useState<SalesPeriod>('daily');
  const { data, isFetching, isError, refetch } = useGetPerformanceLedgerQuery(period);
  // Hide the previous period's rows while the newly selected one loads
  const ledger = data?.period === period ? data : undefined;
  const summary = ledger?.summary;

  return (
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

        <div className="flex items-center p-1 bg-slate-900 rounded-xl border border-slate-800 self-start sm:self-auto">
          {PERIODS.map((t) => (
            <button
              key={t}
              onClick={() => setPeriod(t)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg capitalize transition-all cursor-pointer ${
                period === t
                  ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {isError && !ledger ? (
        <div className="py-12 flex flex-col items-center justify-center gap-3 text-center">
          <AlertTriangle className="w-6 h-6 text-rose-400" />
          <p className="text-sm text-slate-300">Could not load performance ledger</p>
          <button
            onClick={() => refetch()}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      ) : !ledger ? (
        <div className="py-12 flex items-center justify-center">
          <Loader2 className="w-7 h-7 text-cyan-400 animate-spin" />
        </div>
      ) : (
        <div className={`overflow-x-auto transition-opacity ${isFetching ? 'opacity-60' : ''}`}>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/40 text-slate-400 uppercase text-[10px] tracking-wider">
                <th className="py-3 px-4 font-semibold whitespace-nowrap">
                  {period === 'daily' ? `Time (Dhaka, ${BD_TIME_ZONE_LABEL})` : 'Timeframe Segment'}
                </th>
                <th className="py-3 px-4 font-semibold">Products Sold</th>
                <th className="py-3 px-4 font-semibold whitespace-nowrap">Gross Revenue</th>
                <th className="py-3 px-4 font-semibold whitespace-nowrap">Customer Orders</th>
                <th className="py-3 px-4 font-semibold whitespace-nowrap">Units Dispatched</th>
                <th className="py-3 px-4 font-semibold whitespace-nowrap">Avg Basket Size</th>
                <th className="py-3 px-4 font-semibold whitespace-nowrap">Revenue Share</th>
                <th className="py-3 px-4 font-semibold text-right whitespace-nowrap">vs Prev</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {ledger.rows.map((row) => {
                const soldProducts = row.productsSold
                  .map((s) => ({ ...s, units: s.units ?? s.quantity ?? 0 }))
                  .sort((a, b) => b.units - a.units);
                const visibleProducts = soldProducts.slice(0, 3);
                const hiddenProducts = soldProducts.slice(3);

                return (
                  <tr key={row.key} className="hover:bg-slate-900/40 transition-colors">
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-bold text-white font-mono">{row.label}</div>
                      {row.range && row.range !== row.label && (
                        <div className="text-[10px] text-slate-500 font-mono mt-0.5">{row.range}</div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {soldProducts.length === 0 ? (
                        <span className="text-slate-500">—</span>
                      ) : (
                        <div className="flex flex-wrap items-center gap-1.5 max-w-[340px]">
                          {visibleProducts.map((sale, i) => (
                            <span
                              key={sale.productId ?? `${sale.name}-${i}`}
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
                    <td className="py-3 px-4 font-mono font-bold text-emerald-400 text-sm whitespace-nowrap">
                      ৳{row.grossRevenue.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-300 whitespace-nowrap">
                      {plural(row.customerOrders, 'order')}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-300 whitespace-nowrap">
                      {plural(row.unitsDispatched, 'unit')}
                    </td>
                    <td className="py-3 px-4 font-mono text-cyan-400 whitespace-nowrap">
                      ৳{Math.round(row.avgBasketSize).toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <ShareBar percent={row.sharePercent} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Change percent={row.changePercent} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
            {summary && (
              <tfoot>
                <tr className="border-t-2 border-slate-700 bg-slate-900/50 text-slate-200">
                  <td className="py-3 px-4 font-bold uppercase text-[10px] tracking-wider text-slate-400">
                    Period Total
                  </td>
                  <td className="py-3 px-4" />
                  <td className="py-3 px-4 font-mono font-black text-emerald-400 text-sm whitespace-nowrap">
                    ৳{summary.grossRevenue.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 font-mono font-bold whitespace-nowrap">
                    {plural(summary.customerOrders, 'order')}
                  </td>
                  <td className="py-3 px-4 font-mono font-bold whitespace-nowrap">
                    {plural(summary.unitsDispatched, 'unit')}
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-cyan-400 whitespace-nowrap">
                    ৳{Math.round(summary.avgBasketSize).toLocaleString()}
                  </td>
                  <td className="py-3 px-4">
                    <ShareBar percent={summary.grossRevenue > 0 ? 100 : 0} />
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Change percent={summary.changePercent} />
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      )}
    </div>
  );
}

function plural(n: number, word: string) {
  return `${n.toLocaleString()} ${word}${n === 1 ? '' : 's'}`;
}

function ShareBar({ percent }: { percent: number }) {
  const clamped = Math.min(100, Math.max(0, percent));
  return (
    <div className="inline-flex items-center gap-2">
      <div className="w-20 bg-slate-800 rounded-full h-1.5 overflow-hidden">
        <div
          style={{ width: `${clamped}%` }}
          className="bg-gradient-to-r from-cyan-400 to-emerald-400 h-full rounded-full transition-all"
        />
      </div>
      <span className="text-[11px] font-mono text-slate-400 font-semibold w-9">
        {Math.round(clamped)}%
      </span>
    </div>
  );
}

function Change({ percent }: { percent: number }) {
  const value = Math.round(percent * 10) / 10;
  const tone =
    value > 0 ? 'text-emerald-400' : value < 0 ? 'text-rose-400' : 'text-slate-500';
  return (
    <span className={`text-[11px] font-mono font-semibold whitespace-nowrap ${tone}`}>
      {value > 0 ? '+' : ''}
      {value}%
    </span>
  );
}
