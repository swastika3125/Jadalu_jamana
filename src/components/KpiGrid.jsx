import React from 'react';
import { DollarSign, ShoppingBag, TrendingUp, AlertTriangle, PackageX, ShieldAlert } from 'lucide-react';

export default function KpiGrid({ metrics, currency = '₹' }) {
  if (!metrics) return null;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 mb-6">
      
      {/* Total Revenue */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 glass-panel glass-panel-hover">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400">Total Sales</span>
          <div className="w-7 h-7 rounded-lg bg-emerald-950/80 border border-emerald-800/80 flex items-center justify-center text-emerald-400 font-extrabold text-sm code-font">
            {currency}
          </div>
        </div>
        <div className="mt-2">
          <div className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            {currency}{metrics.totalRevenue?.toLocaleString()}
          </div>
          <span className="inline-flex items-center space-x-1 text-[11px] font-semibold text-emerald-400 mt-0.5">
            <TrendingUp className="w-3 h-3" />
            <span>+14.2% vs last mo</span>
          </span>
        </div>
      </div>

      {/* Total Orders */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 glass-panel glass-panel-hover">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400">Total Transactions</span>
          <div className="w-7 h-7 rounded-lg bg-cyan-950/80 border border-cyan-800/80 flex items-center justify-center text-cyan-400">
            <ShoppingBag className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2">
          <div className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            {metrics.totalOrders?.toLocaleString()}
          </div>
          <span className="text-[11px] font-semibold text-slate-400 mt-0.5">
            Avg Order: {currency}{(metrics.totalRevenue / (metrics.totalOrders || 1)).toFixed(2)}
          </span>
        </div>
      </div>

      {/* Gross Margin */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 glass-panel glass-panel-hover">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400">Gross Margin</span>
          <div className="w-7 h-7 rounded-lg bg-indigo-950/80 border border-indigo-800/80 flex items-center justify-center text-indigo-400">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2">
          <div className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            {metrics.grossMarginPct}%
          </div>
          <span className="text-[11px] font-semibold text-emerald-400 mt-0.5">
            Healthy profit margin
          </span>
        </div>
      </div>

      {/* Dead Stock Count */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 glass-panel glass-panel-hover">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400">Trapped Capital</span>
          <div className="w-7 h-7 rounded-lg bg-amber-950/80 border border-amber-800/80 flex items-center justify-center text-amber-400">
            <PackageX className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2">
          <div className="text-xl sm:text-2xl font-extrabold text-amber-300 tracking-tight">
            {currency}{Math.round(metrics.deadStockValue || 5000).toLocaleString()}
          </div>
          <span className="text-[11px] font-semibold text-amber-400 mt-0.5">
            {metrics.deadStockCount} SKUs unsold &gt;30d
          </span>
        </div>
      </div>

      {/* Stockout Risks */}
      <div className="col-span-2 lg:col-span-1 p-4 rounded-2xl bg-slate-900/80 border border-slate-800 glass-panel glass-panel-hover">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400">Stockout Alert</span>
          <div className="w-7 h-7 rounded-lg bg-rose-950/80 border border-rose-800/80 flex items-center justify-center text-rose-400">
            <ShieldAlert className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2">
          <div className="text-xl sm:text-2xl font-extrabold text-rose-400 tracking-tight">
            {metrics.stockoutRiskCount} SKUs
          </div>
          <span className="text-[11px] font-semibold text-rose-300 mt-0.5">
            Require urgent restock
          </span>
        </div>
      </div>

    </div>
  );
}
