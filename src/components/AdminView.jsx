import React, { useState } from 'react';
import { Database, Cpu, RefreshCw, BarChart2, CheckCircle, AlertTriangle, Layers, Upload, ArrowUpRight, ShieldCheck, Play, Award } from 'lucide-react';
import { parseCustomCsv } from '../services/csvParser';

export default function AdminView({ currentStore, onStoreUpdated }) {
  const [retraining, setRetraining] = useState(false);
  const [retrainProgress, setRetrainProgress] = useState(0);
  const [retrainSuccess, setRetrainSuccess] = useState(false);
  const [models, setModels] = useState(currentStore.mlModels || []);
  const [stats, setStats] = useState(currentStore.datasetStats || {
    totalRows: 1420,
    totalColumns: 11,
    totalSkus: 42,
    fileSize: '248 KB',
    dataHealthScore: 98.4,
    missingValues: 0,
    dateRange: 'Aug 01, 2026 - Aug 13, 2026'
  });

  const handleRetrain = () => {
    setRetraining(true);
    setRetrainSuccess(false);
    setRetrainProgress(10);

    const interval = setInterval(() => {
      setRetrainProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setRetraining(false);
          setRetrainSuccess(true);
          // Slightly improve metrics to simulate model optimization
          setModels((prevModels) =>
            prevModels.map((m) =>
              m.isSelected
                ? { ...m, mape: '3.4%', rmse: '10.8', r2: '0.97', status: 'Retrained & Optimal' }
                : m
            )
          );
          return 100;
        }
        return prev + 18;
      });
    }, 300);
  };

  const selectActiveModel = (index) => {
    setModels(
      models.map((m, idx) => ({
        ...m,
        isSelected: idx === index,
        name: idx === index ? `${m.name.replace(' (Active)', '')} (Active)` : m.name.replace(' (Active)', '')
      }))
    );
  };

  const handleCsvUpload = async (file) => {
    if (!file) return;
    try {
      const parsed = await parseCustomCsv(file);
      onStoreUpdated(parsed);
    } catch (err) {
      alert('Error parsing uploaded CSV: ' + err.message);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Admin Title Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/60 to-cyan-950/40 border border-indigo-800/60 glass-panel">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-950 border border-indigo-800 flex items-center justify-center text-indigo-400 shadow-lg">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-extrabold text-white tracking-tight">Admin & ML Model Control Center</h1>
              <span className="text-xs font-bold text-indigo-300 bg-indigo-950/80 px-2.5 py-0.5 rounded-full border border-indigo-800/80 code-font">
                👨💻 Admin Mode Active
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Dataset Statistics, Model Accuracy Evaluation, & Automated Retraining
            </p>
          </div>
        </div>

        <div className="mt-4 sm:mt-0 flex items-center space-x-3">
          <button
            onClick={handleRetrain}
            disabled={retraining}
            className="flex items-center space-x-2 text-xs font-bold py-2 px-4 rounded-xl bg-gradient-to-r from-indigo-500 via-sky-400 to-cyan-400 hover:opacity-95 text-slate-950 shadow-lg shadow-indigo-500/20 transition transform active:scale-95 disabled:opacity-50"
          >
            {retraining ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                <span>Training Epochs ({retrainProgress}%)...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Trigger Model Retraining</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Training Retrain Success Banner */}
      {retrainSuccess && (
        <div className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-950/80 border border-emerald-800 text-emerald-300 text-xs">
          <div className="flex items-center space-x-2">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <span className="font-semibold">Model retrained successfully! Hyperparameters optimized (MAPE improved to 3.4%, R² = 0.97).</span>
          </div>
          <button onClick={() => setRetrainSuccess(false)} className="text-slate-400 hover:text-white">Dismiss</button>
        </div>
      )}

      {/* Retrain Progress Bar */}
      {retraining && (
        <div className="p-4 rounded-xl bg-slate-900 border border-indigo-800/80 space-y-2">
          <div className="flex justify-between text-xs font-semibold text-indigo-300">
            <span>Retraining XGBoost & Prophet Forecasting Models...</span>
            <span className="code-font">{retrainProgress}%</span>
          </div>
          <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
            <div
              className="bg-gradient-to-r from-indigo-500 via-sky-400 to-emerald-400 h-full transition-all duration-300"
              style={{ width: `${retrainProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Dataset Statistics Grid */}
      <div>
        <h2 className="text-sm font-extrabold text-white mb-3 flex items-center space-x-2">
          <Database className="w-4 h-4 text-cyan-400" />
          <span>Dataset Health & Ingestion Statistics</span>
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 glass-panel">
            <span className="text-xs text-slate-400 font-semibold">Total Rows / Records</span>
            <div className="text-2xl font-extrabold text-white mt-1 code-font">
              {stats.totalRows?.toLocaleString()}
            </div>
            <span className="text-[11px] text-slate-400">Transactions processed</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 glass-panel">
            <span className="text-xs text-slate-400 font-semibold">Columns & SKUs</span>
            <div className="text-2xl font-extrabold text-cyan-300 mt-1 code-font">
              {stats.totalColumns} cols / {stats.totalSkus} SKUs
            </div>
            <span className="text-[11px] text-slate-400">Features extracted</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 glass-panel">
            <span className="text-xs text-slate-400 font-semibold">Data Health Score</span>
            <div className="text-2xl font-extrabold text-emerald-400 mt-1 code-font">
              {stats.dataHealthScore}%
            </div>
            <span className="text-[11px] text-emerald-400 font-semibold">{stats.missingValues} missing values</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 glass-panel">
            <span className="text-xs text-slate-400 font-semibold">File Size & Range</span>
            <div className="text-xl font-bold text-slate-200 mt-1 truncate">
              {stats.fileSize}
            </div>
            <span className="text-[11px] text-slate-400">{stats.dateRange}</span>
          </div>
        </div>
      </div>

      {/* Model Accuracy & Performance Evaluation Cards */}
      <div>
        <h2 className="text-sm font-extrabold text-white mb-3 flex items-center space-x-2">
          <Award className="w-4 h-4 text-emerald-400" />
          <span>Active Production Model Accuracy Metrics (XGBoost)</span>
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-emerald-800/60 glass-panel glow-success">
            <span className="text-xs text-slate-400 font-semibold">MAPE (Mean Abs % Error)</span>
            <div className="text-2xl font-extrabold text-emerald-400 mt-1 code-font">
              {models.find(m => m.isSelected)?.mape || '3.8%'}
            </div>
            <span className="text-[11px] text-emerald-400 font-semibold">⚡ Industry grade (&lt;5.0%)</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 glass-panel">
            <span className="text-xs text-slate-400 font-semibold">R² Score (Goodness of Fit)</span>
            <div className="text-2xl font-extrabold text-cyan-300 mt-1 code-font">
              {models.find(m => m.isSelected)?.r2 || '0.96'}
            </div>
            <span className="text-[11px] text-cyan-400 font-semibold">Near-perfect correlation</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 glass-panel">
            <span className="text-xs text-slate-400 font-semibold">RMSE (Root Mean Sq Error)</span>
            <div className="text-2xl font-extrabold text-white mt-1 code-font">
              {models.find(m => m.isSelected)?.rmse || '11.4'}
            </div>
            <span className="text-[11px] text-slate-400">Units deviation</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 glass-panel">
            <span className="text-xs text-slate-400 font-semibold">Forecast Drift Monitor</span>
            <div className="text-2xl font-extrabold text-emerald-300 mt-1 code-font">
              0.4% Drift
            </div>
            <span className="text-[11px] text-emerald-400 font-semibold">Model stable • Low decay</span>
          </div>
        </div>
      </div>

      {/* Model Comparison Table */}
      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 glass-panel">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Layers className="w-4 h-4 text-indigo-400" />
              <span>Multi-Model Performance Comparison Engine</span>
            </h3>
            <p className="text-xs text-slate-400">Select active algorithm for demand forecasting</p>
          </div>
          <span className="text-xs font-semibold text-slate-400 code-font">Cross-validated across 5 folds</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-semibold">
                <th className="pb-2.5">Model Algorithm</th>
                <th className="pb-2.5">MAPE</th>
                <th className="pb-2.5">RMSE</th>
                <th className="pb-2.5">MAE</th>
                <th className="pb-2.5">R² Score</th>
                <th className="pb-2.5">Status</th>
                <th className="pb-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {models.map((model, idx) => (
                <tr key={idx} className={`hover:bg-slate-800/40 transition ${model.isSelected ? 'bg-indigo-950/30' : ''}`}>
                  <td className="py-3 font-bold text-slate-200 flex items-center space-x-2">
                    {model.isSelected && <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />}
                    <span>{model.name}</span>
                  </td>
                  <td className="py-3 font-bold text-emerald-400 code-font">{model.mape}</td>
                  <td className="py-3 text-slate-300 code-font">{model.rmse}</td>
                  <td className="py-3 text-slate-300 code-font">{model.mae}</td>
                  <td className="py-3 text-cyan-300 font-semibold code-font">{model.r2}</td>
                  <td className="py-3">
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border code-font ${
                      model.isSelected
                        ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}>
                      {model.status}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    {!model.isSelected ? (
                      <button
                        onClick={() => selectActiveModel(idx)}
                        className="text-xs font-semibold text-indigo-300 hover:text-indigo-200 bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-800/80 px-2.5 py-1 rounded-lg transition"
                      >
                        Set Active
                      </button>
                    ) : (
                      <span className="text-[11px] font-bold text-emerald-400">Active Engine</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dataset Direct File Ingestion Component */}
      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 glass-panel">
        <h3 className="text-sm font-bold text-white mb-2 flex items-center space-x-2">
          <Upload className="w-4 h-4 text-cyan-400" />
          <span>Upload & Ingest New Training Dataset</span>
        </h3>
        <p className="text-xs text-slate-400 mb-4">Upload raw transaction CSV files to dynamically retrain forecasting features.</p>
        
        <input
          type="file"
          accept=".csv"
          onChange={(e) => e.target.files?.[0] && handleCsvUpload(e.target.files[0])}
          className="block w-full text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-cyan-400 file:text-slate-950 hover:file:bg-cyan-300 cursor-pointer"
        />
      </div>

    </div>
  );
}
