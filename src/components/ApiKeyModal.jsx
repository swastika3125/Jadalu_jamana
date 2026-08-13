import React, { useState } from 'react';
import { X, Key, CheckCircle, ShieldCheck } from 'lucide-react';

export default function ApiKeyModal({ apiKey, onSave, onClose }) {
  const [keyInput, setKeyInput] = useState(apiKey || '');

  const handleSave = (e) => {
    e.preventDefault();
    onSave(keyInput);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-6 glass-panel">
        
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-emerald-950 border border-emerald-800 flex items-center justify-center text-emerald-400">
            <Key className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-white">Configure Gemini LLM API Key</h3>
            <p className="text-xs text-slate-400">Optional: Enables live Gemini 2.5 Flash calls</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">
              Gemini API Key
            </label>
            <input
              type="password"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-white code-font placeholder-slate-600 focus:outline-none"
            />
            <p className="text-[11px] text-slate-400 mt-1.5">
              If left blank, PulseRetail AI automatically uses its zero-latency deterministic pattern engine (perfect for hackathon demos).
            </p>
          </div>

          <div className="pt-2 flex justify-end space-x-2">
            <button
              type="button"
              onClick={() => { onSave(''); onClose(); }}
              className="px-3.5 py-2 rounded-xl text-slate-400 hover:text-white transition"
            >
              Clear Key
            </button>

            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold transition shadow-lg shadow-emerald-500/20"
            >
              Save Configuration
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
