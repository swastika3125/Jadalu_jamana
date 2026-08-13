import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { TrendingUp, BarChart3, Package, ArrowUpRight } from 'lucide-react';

export default function AnalyticsCharts({ salesTrend, productMatrix }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
      
      {/* 7-Day Revenue Trend Chart */}
      <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-900/80 border border-slate-800 glass-panel">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <span>Weekly Revenue & Gross Profit Trajectory</span>
            </h3>
            <p className="text-xs text-slate-400">7-day rolling performance breakdown</p>
          </div>
          <div className="flex items-center space-x-3 text-xs code-font">
            <span className="flex items-center space-x-1 text-cyan-400">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block" />
              <span>Revenue</span>
            </span>
            <span className="flex items-center space-x-1 text-emerald-400">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
              <span>Profit</span>
            </span>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={salesTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#34d399" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#34d399" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis dataKey="date" stroke="#64748b" tick={{ fontSize: 11 }} />
              <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#0f172a', 
                  borderColor: '#334155', 
                  borderRadius: '12px',
                  color: '#f8fafc',
                  fontSize: '12px'
                }} 
              />
              <Area type="monotone" dataKey="revenue" stroke="#38bdf8" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
              <Area type="monotone" dataKey="profit" stroke="#34d399" strokeWidth={2} fillOpacity={1} fill="url(#colorProfit)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Product Inventory Matrix */}
      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 glass-panel">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-white flex items-center space-x-2">
            <Package className="w-4 h-4 text-emerald-400" />
            <span>Product Velocity Matrix</span>
          </h3>
          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold code-font">Live Status</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-semibold">
                <th className="pb-2">Product</th>
                <th className="pb-2">Margin</th>
                <th className="pb-2">Stock</th>
                <th className="pb-2 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {productMatrix?.map((item, idx) => {
                const isRisk = item.status === 'Stockout Risk' || item.status === 'Out of Stock';
                const isDead = item.status === 'Dead Stock';

                const statusBg = isRisk
                  ? 'bg-rose-950/80 text-rose-300 border-rose-800/80'
                  : isDead
                  ? 'bg-amber-950/80 text-amber-300 border-amber-800/80'
                  : 'bg-emerald-950/80 text-emerald-300 border-emerald-800/80';

                return (
                  <tr key={idx} className="hover:bg-slate-800/40 transition">
                    <td className="py-2.5 font-medium text-slate-200 truncate max-w-[120px]" title={item.name}>
                      {item.name}
                    </td>
                    <td className="py-2.5 text-slate-400 code-font">
                      {item.margin}%
                    </td>
                    <td className="py-2.5 text-slate-300 font-semibold code-font">
                      {item.stock}
                    </td>
                    <td className="py-2.5 text-right">
                      <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusBg} code-font`}>
                        {item.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
