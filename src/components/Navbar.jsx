import React from 'react';
import { Store, Upload, Sparkles, Key, Download, LogIn, LogOut, Shield, Cpu } from 'lucide-react';
import { SAMPLE_STORES } from '../data/sampleData';

export default function Navbar({
  isAuthenticated,
  currentStore,
  currentRole,
  onSelectRole,
  onSelectStore,
  onResetToUpload,
  onOpenApiKeyModal,
  onOpenLoginModal,
  onLogout,
  hasApiKey
}) {
  const downloadSampleCsv = (e) => {
    e.stopPropagation();
    const csvContent = "data:text/csv;charset=utf-8," + encodeURIComponent(currentStore.rawCsv);
    const link = document.createElement("a");
    link.setAttribute("href", csvContent);
    link.setAttribute("download", currentStore.fileName || "sample_store_data.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand & Logo */}
        <div className="flex items-center space-x-3 cursor-pointer" onClick={onResetToUpload}>
          <div className="relative">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 via-sky-400 to-emerald-400 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Sparkles className="w-5 h-5 text-slate-950 stroke-[2.5]" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-slate-950 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white via-slate-200 to-cyan-300 bg-clip-text text-transparent">
                PulseRetail<span className="text-cyan-400">.AI</span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-cyan-950/80 text-cyan-400 border border-cyan-800/60 code-font">
                v1.0
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">1-Click Store Decision Engine</p>
          </div>
        </div>

        {/* Actions & Role Switcher */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          
          {isAuthenticated ? (
            <>
              {/* Role Toggle Switcher */}
              <div className="flex items-center bg-slate-900/90 rounded-xl p-1 border border-slate-800">
                <button
                  onClick={() => onSelectRole('MANAGER')}
                  className={`text-xs font-bold px-2.5 py-1 rounded-lg transition flex items-center space-x-1 ${
                    currentRole === 'MANAGER'
                      ? 'bg-cyan-400 text-slate-950 shadow-md'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>🏬 Manager</span>
                </button>
                <button
                  onClick={() => onSelectRole('ADMIN')}
                  className={`text-xs font-bold px-2.5 py-1 rounded-lg transition flex items-center space-x-1 ${
                    currentRole === 'ADMIN'
                      ? 'bg-indigo-500 text-white shadow-md'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>👨💻 Admin</span>
                </button>
              </div>

              {/* Store Switcher */}
              {currentStore && (
                <div className="relative hidden md:flex items-center bg-slate-900/90 rounded-xl p-1 border border-slate-800">
                  <Store className="w-4 h-4 text-cyan-400 ml-2 mr-1" />
                  <select
                    value={currentStore.id}
                    onChange={(e) => {
                      const s = SAMPLE_STORES.find(st => st.id === e.target.value);
                      if (s) onSelectStore(s);
                    }}
                    className="bg-transparent text-xs font-semibold text-slate-200 py-1.5 pl-1 pr-6 focus:outline-none cursor-pointer"
                  >
                    {SAMPLE_STORES.map(s => (
                      <option key={s.id} value={s.id} className="bg-slate-900 text-slate-200">
                        {s.icon} {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Upload CSV Spreadsheet Button */}
              <button
                onClick={onResetToUpload}
                title="Upload & Import new CSV spreadsheet"
                className="flex items-center space-x-1.5 text-xs font-bold text-slate-950 bg-gradient-to-r from-cyan-400 via-sky-300 to-emerald-400 hover:opacity-95 px-3 py-1.5 rounded-xl shadow-md shadow-cyan-500/20 transition transform active:scale-95 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Upload CSV</span>
              </button>

              {/* Download Raw CSV */}
              {currentStore && (
                <button
                  onClick={downloadSampleCsv}
                  title="Download current store CSV"
                  className="hidden lg:flex items-center space-x-1.5 text-xs font-medium text-slate-300 bg-slate-900/80 hover:bg-slate-800 border border-slate-800 px-3 py-1.5 rounded-xl transition"
                >
                  <Download className="w-3.5 h-3.5 text-slate-400" />
                  <span>Export CSV</span>
                </button>
              )}

              {/* API Key Modal Button */}
              <button
                onClick={onOpenApiKeyModal}
                className={`flex items-center space-x-1.5 text-xs font-medium px-3 py-1.5 rounded-xl border transition ${
                  hasApiKey
                    ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800/80 shadow-sm shadow-emerald-900/30'
                    : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:border-slate-700'
                }`}
              >
                <Key className={`w-3.5 h-3.5 ${hasApiKey ? 'text-emerald-400' : 'text-slate-400'}`} />
                <span className="hidden lg:inline">{hasApiKey ? 'Gemini AI Active' : 'Key'}</span>
              </button>

              {/* Log Out Button */}
              <button
                onClick={onLogout}
                className="flex items-center space-x-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-rose-950/80 text-rose-300 border border-rose-800/80 hover:bg-rose-900 transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Log Out</span>
              </button>
            </>
          ) : (
            /* Unauthenticated Navbar Button */
            <button
              onClick={onOpenLoginModal}
              className="flex items-center space-x-2 text-xs font-bold text-slate-950 bg-gradient-to-r from-cyan-400 via-sky-400 to-emerald-400 hover:opacity-95 px-4 py-2 rounded-xl shadow-md shadow-cyan-500/20 transition transform active:scale-95"
            >
              <LogIn className="w-4 h-4 stroke-[2.5]" />
              <span>Login / Sign Up</span>
            </button>
          )}

        </div>

      </div>
    </header>
  );
}
