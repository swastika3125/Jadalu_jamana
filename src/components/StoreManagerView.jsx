import React, { useState } from 'react';
import KpiGrid from './KpiGrid';
import ActionCards from './ActionCards';
import { Store, TrendingUp, AlertTriangle, PackageX, Layers, CheckCircle2, ShieldAlert, Sparkles, Filter, MapPin } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function StoreManagerView({ currentStore, onExecuteAction, onSelectCategory }) {
  const [selectedBranch, setSelectedBranch] = useState(currentStore.branches?.[0]?.id || 'br-all');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [showForecastOverlay, setShowForecastOverlay] = useState(true);

  if (!currentStore) return null;

  const branches = currentStore.branches || [
    { id: 'br-vizag', name: 'Vizag Central Branch (Dwaraka Nagar)', location: 'Visakhapatnam' },
    { id: 'br-mvp', name: 'MVP Colony Branch (Sector 4)', location: 'Visakhapatnam' },
    { id: 'br-gajuwaka', name: 'Gajuwaka Industrial Hub', location: 'Visakhapatnam' }
  ];

  const categories = ['ALL', ...new Set(currentStore.productMatrix?.map(p => p.category || 'General'))];

  // Filter products by selected category
  const filteredProducts = selectedCategory === 'ALL'
    ? currentStore.productMatrix
    : currentStore.productMatrix.filter(p => (p.category || 'General') === selectedCategory);

  const stockoutRiskProducts = filteredProducts.filter(p => p.status === 'Stockout Risk' || p.status === 'Out of Stock');
  const overstockRiskProducts = filteredProducts.filter(p => p.status === 'Overstock Risk' || p.status === 'Dead Stock');

  const activeBranchName = branches.find(b => b.id === selectedBranch)?.name || branches[0]?.name;

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Branch & Category Selection Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/40 border border-slate-800/80 glass-panel gap-4">
        
        {/* Left Store Info */}
        <div className="flex items-center space-x-3">
          <span className="text-3xl p-2 bg-slate-950/80 rounded-xl border border-slate-800">{currentStore.icon}</span>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-extrabold text-white tracking-tight">{currentStore.name}</h1>
              <span className="text-xs font-bold text-emerald-400 bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-emerald-800/80 code-font">
                Manager Portal
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5 flex items-center space-x-1">
              <MapPin className="w-3 h-3 text-cyan-400 shrink-0" />
              <span>Active Branch: <strong className="text-cyan-300 font-semibold">{activeBranchName}</strong></span>
            </p>
          </div>
        </div>

        {/* Right Controls: Branch Selector Dropdown & Category Filters */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Branch Dropdown Selector */}
          <div className="flex items-center space-x-2 bg-slate-950/90 rounded-xl p-1.5 border border-cyan-800/80">
            <MapPin className="w-4 h-4 text-cyan-400 ml-1 shrink-0" />
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="bg-transparent text-xs font-bold text-cyan-300 py-1 pl-1 pr-4 focus:outline-none cursor-pointer code-font"
            >
              {branches.map(b => (
                <option key={b.id} value={b.id} className="bg-slate-900 text-slate-200">
                  📍 {b.name}
                </option>
              ))}
            </select>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center space-x-1.5 overflow-x-auto">
            <Filter className="w-4 h-4 text-cyan-400 shrink-0" />
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition ${
                  selectedCategory === cat
                    ? 'bg-cyan-400 text-slate-950 border-cyan-300 shadow-md shadow-cyan-500/20'
                    : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

        </div>
      </div>

      {/* CSV Data Explanation & Direct Upload Action Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-cyan-950/60 via-slate-900 to-indigo-950/60 border border-cyan-800/60 flex flex-col md:flex-row items-center justify-between gap-4 glass-panel">
        <div className="flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-xl bg-cyan-950 border border-cyan-700 flex items-center justify-center text-cyan-300 shrink-0 shadow-lg">
            <Sparkles className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <h4 className="text-sm font-extrabold text-white">How CSV Sales Data is Analyzed by PulseRetail AI</h4>
            <p className="text-xs text-slate-300 mt-0.5">
              Upload any raw Excel/CSV spreadsheet. Our Pandas & Flask engine standardizes headers, calculates <strong>Total Sales (₹)</strong>, <strong>Gross Profit (₹)</strong>, flags <strong>Dead Stock Trapped Cash</strong>, and generates 1-click Action Cards.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <a
            href="http://localhost:5000/api/export-csv"
            download
            className="text-xs font-bold px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 transition flex items-center space-x-1.5"
          >
            <span>📥 Export Enriched CSV</span>
          </a>
        </div>
      </div>

      {/* Top Sales & Risk KPIs (Rupee Currency) */}
      <KpiGrid metrics={currentStore.metrics} currency="₹" />

      {/* Recommended Inventory Action Cards */}
      <ActionCards
        cards={currentStore.actionCards}
        onExecuteAction={onExecuteAction}
      />

      {/* Forecast vs Actual Comparison Chart Section (Rupee Currency) */}
      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 glass-panel">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <span>Forecast vs. Actual Sales History ({activeBranchName})</span>
            </h3>
            <p className="text-xs text-slate-400">Comparing ML model predicted demand against actual sales revenue in Indian Rupees (₹)</p>
          </div>

          <div className="mt-2 sm:mt-0 flex items-center space-x-3 text-xs code-font">
            <button
              onClick={() => setShowForecastOverlay(!showForecastOverlay)}
              className={`px-3 py-1 rounded-xl border text-xs font-semibold transition ${
                showForecastOverlay
                  ? 'bg-indigo-950 text-indigo-300 border-indigo-800'
                  : 'bg-slate-900 text-slate-400 border-slate-800'
              }`}
            >
              {showForecastOverlay ? '✓ Forecast Overlay On' : '+ Show Forecast Overlay'}
            </button>

            <span className="flex items-center space-x-1 text-cyan-400">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block" />
              <span>Actual Sales (₹)</span>
            </span>

            {showForecastOverlay && (
              <span className="flex items-center space-x-1 text-indigo-400">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-400 inline-block" />
                <span>ML Forecast (₹)</span>
              </span>
            )}
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={currentStore.forecastVsActual || currentStore.salesTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#818cf8" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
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
              <Area type="monotone" dataKey="actual" stroke="#38bdf8" strokeWidth={2} fillOpacity={1} fill="url(#colorActual)" name="Actual Sales (₹)" />
              {showForecastOverlay && (
                <Area type="monotone" dataKey="forecast" stroke="#818cf8" strokeWidth={2} strokeDasharray="4 4" fillOpacity={1} fill="url(#colorForecast)" name="Predicted Demand (₹)" />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Stockout Risk & Overstock Risk Dual Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Stockout-Risk Products Panel */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-rose-900/60 glass-panel">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              <span>Stockout-Risk Products ({activeBranchName})</span>
            </h3>
            <span className="text-xs font-bold text-rose-400 bg-rose-950/80 px-2 py-0.5 rounded-full border border-rose-800 code-font">
              Urgent Restock
            </span>
          </div>

          <div className="space-y-2.5">
            {stockoutRiskProducts.length > 0 ? (
              stockoutRiskProducts.map((p, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-white">{p.name}</p>
                    <p className="text-[11px] text-slate-400">Velocity: <span className="text-cyan-400 font-semibold">{p.velocity}</span> • Margin: {p.margin}%</p>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-extrabold text-rose-400 code-font">{p.stock} units left</span>
                    <p className="text-[10px] text-rose-300">Run out in &lt;24h</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 italic py-2">No stockout risks detected in selected category.</p>
            )}
          </div>
        </div>

        {/* Overstock-Risk Products Panel */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-amber-900/60 glass-panel">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <PackageX className="w-4 h-4 text-amber-400" />
              <span>Overstock-Risk Products ({activeBranchName})</span>
            </h3>
            <span className="text-xs font-bold text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded-full border border-amber-800 code-font">
              Trapped Capital
            </span>
          </div>

          <div className="space-y-2.5">
            {overstockRiskProducts.length > 0 ? (
              overstockRiskProducts.map((p, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-white">{p.name}</p>
                    <p className="text-[11px] text-slate-400">Velocity: <span className="text-amber-400 font-semibold">{p.velocity}</span> • Margin: {p.margin}%</p>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-extrabold text-amber-300 code-font">{p.stock} in stock</span>
                    <p className="text-[10px] text-amber-400">Unsold &gt;30 days</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 italic py-2">No overstock risks detected in selected category.</p>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
