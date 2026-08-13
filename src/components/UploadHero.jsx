import React, { useState, useRef } from 'react';
import { Upload, FileSpreadsheet, ArrowRight, Sparkles, CheckCircle2, ShieldCheck, Zap, AlertCircle } from 'lucide-react';
import { SAMPLE_STORES } from '../data/sampleData';
import { parseCustomCsv } from '../services/csvParser';
import { uploadCSVToBackend } from '../services/api';

export default function UploadHero({ onStoreLoaded }) {
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const handleFile = async (file) => {
    if (!file) return;
    if (!file.name.endsWith('.csv') && file.type !== 'text/csv') {
      setError('Please upload a valid .csv spreadsheet file.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      // Send to Flask backend API
      uploadCSVToBackend(file).catch(err => console.log('Backend sync warning:', err));
      
      const parsedStore = await parseCustomCsv(file);
      onStoreLoaded(parsedStore);
    } catch (err) {
      console.error(err);
      setError('Failed to parse CSV file. Please ensure it contains product sales columns.');
    } finally {
      setLoading(false);
    }
  };

  const onDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center">
      
      {/* Badge */}
      <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-cyan-950/80 border border-cyan-800/60 text-cyan-300 text-xs font-semibold mb-6 shadow-inner">
        <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
        <span>Hackathon Ready • Zero Setup Required</span>
      </div>

      {/* Main Headline */}
      <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight bg-gradient-to-b from-white via-slate-100 to-slate-400 bg-clip-text text-transparent max-w-3xl mx-auto leading-[1.15]">
        Turn Spreadsheet Sales into <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-emerald-400 bg-clip-text text-transparent">Daily Profit Decisions</span>
      </h1>
      
      <p className="mt-4 text-base sm:text-lg text-slate-400 max-w-2xl mx-auto">
        Stop spending hours building Excel pivot tables. Drag & drop any raw transaction log to receive 3 dollar-quantified action cards with 1-click execution.
      </p>

      {/* Drag and Drop Zone */}
      <div className="mt-8 max-w-2xl mx-auto">
        <div
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative group cursor-pointer p-8 sm:p-10 rounded-2xl border-2 border-dashed transition-all duration-300 ${
            isDragging
              ? 'border-cyan-400 bg-cyan-950/30 scale-[1.01]'
              : 'border-slate-800 hover:border-cyan-500/60 bg-slate-900/60 hover:bg-slate-900/90'
          } glass-panel`}
        >
          <input
            type="file"
            ref={fileInputRef}
            accept=".csv"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            className="hidden"
          />

          <div className="flex flex-col items-center justify-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-cyan-950/80 border border-cyan-800/80 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition duration-300 shadow-xl shadow-cyan-950">
              {loading ? (
                <div className="w-8 h-8 border-3 border-cyan-400 border-t-transparent rounded-full animate-spin" />
              ) : (
                <Upload className="w-8 h-8 stroke-[2]" />
              )}
            </div>

            <div>
              <p className="text-base font-bold text-slate-200">
                {loading ? 'Analyzing CSV Sales Data...' : 'Drop your sales CSV spreadsheet here'}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Supports Square, Shopify, Excel, POS dumps, or custom CSV files
              </p>
            </div>

            <div className="pt-2">
              <span className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-cyan-950 bg-cyan-400 hover:bg-cyan-300 transition shadow-md shadow-cyan-500/20">
                <span>Select CSV File</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-3 flex items-center justify-center space-x-2 text-xs text-rose-400 bg-rose-950/60 border border-rose-900/80 p-2.5 rounded-xl">
            <AlertCircle className="w-4 h-4" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Sample Datasets Selector */}
      <div className="mt-10 pt-8 border-t border-slate-800/80 max-w-3xl mx-auto">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
          ⚡ No CSV on hand? Click a pre-loaded sample store:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {SAMPLE_STORES.map((store) => (
            <button
              key={store.id}
              onClick={() => onStoreLoaded(store)}
              className="flex flex-col items-start p-3.5 rounded-xl bg-slate-900/80 hover:bg-slate-800/90 border border-slate-800 hover:border-cyan-500/50 text-left transition group glass-panel-hover"
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-2xl">{store.icon}</span>
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-md border border-emerald-800/60 code-font">
                  {store.category}
                </span>
              </div>
              <p className="font-bold text-sm text-slate-200 mt-2 group-hover:text-cyan-300 transition">
                {store.name}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Rev: ${store.metrics.totalRevenue.toLocaleString()} • {store.actionCards.length} Action Cards
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Features Grid */}
      <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto text-left">
        <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800/80 glass-panel">
          <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-800 flex items-center justify-center text-cyan-400 mb-3">
            <Zap className="w-4 h-4" />
          </div>
          <h4 className="font-bold text-sm text-slate-200">Zero-Config AI Parser</h4>
          <p className="text-xs text-slate-400 mt-1">
            Auto-detects non-standard column headers like <code className="text-cyan-400">tx_val</code> or <code className="text-cyan-400">qty_sold</code> in milliseconds.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800/80 glass-panel">
          <div className="w-8 h-8 rounded-lg bg-emerald-950 border border-emerald-800 flex items-center justify-center text-emerald-400 mb-3">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <h4 className="font-bold text-sm text-slate-200">Quantified $ Action Cards</h4>
          <p className="text-xs text-slate-400 mt-1">
            Skips overwhelming graphs and directly outputs 3 high-impact profit actions with clear dollar tags.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800/80 glass-panel">
          <div className="w-8 h-8 rounded-lg bg-indigo-950 border border-indigo-800 flex items-center justify-center text-indigo-400 mb-3">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <h4 className="font-bold text-sm text-slate-200">1-Click PO & Operational Execution</h4>
          <p className="text-xs text-slate-400 mt-1">
            Turn insights directly into supplier Purchase Orders (PO) or clearance bundle rules with 1 click.
          </p>
        </div>
      </div>

    </div>
  );
}
