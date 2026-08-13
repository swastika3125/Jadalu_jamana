import React from 'react';
import { AlertTriangle, TrendingUp, Sparkles, CheckCircle2, ArrowRight, Zap, RefreshCw } from 'lucide-react';

export default function ActionCards({ cards, onExecuteAction }) {
  if (!cards || cards.length === 0) return null;

  return (
    <div className="mb-8">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <div className="w-2 h-5 bg-gradient-to-b from-cyan-400 to-emerald-400 rounded-full" />
          <h2 className="text-lg font-extrabold text-white tracking-tight">
            AI Co-Pilot Decision Engine
          </h2>
          <span className="text-xs font-bold text-cyan-400 bg-cyan-950/80 px-2.5 py-0.5 rounded-full border border-cyan-800/80 code-font">
            Top 3 Profit Actions Today
          </span>
        </div>
        <span className="text-xs text-slate-400 hidden sm:inline">Updated 1 min ago • Zero math hallucination</span>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {cards.map((card, idx) => {
          const isHigh = card.urgency === 'HIGH';
          const isMedium = card.urgency === 'MEDIUM';

          const cardBorder = isHigh
            ? 'border-rose-500/40 hover:border-rose-400 glow-high'
            : isMedium
            ? 'border-amber-500/40 hover:border-amber-400 glow-medium'
            : 'border-emerald-500/40 hover:border-emerald-400 glow-success';

          const badgeBg = isHigh
            ? 'bg-rose-950/90 text-rose-300 border-rose-800'
            : isMedium
            ? 'bg-amber-950/90 text-amber-300 border-amber-800'
            : 'bg-emerald-950/90 text-emerald-300 border-emerald-800';

          const impactColor = isHigh
            ? 'text-rose-400 bg-rose-950/80 border-rose-800/80'
            : isMedium
            ? 'text-amber-300 bg-amber-950/80 border-amber-800/80'
            : 'text-emerald-300 bg-emerald-950/80 border-emerald-800/80';

          return (
            <div
              key={card.id || idx}
              className={`relative flex flex-col justify-between p-5 rounded-2xl bg-slate-900/90 border glass-panel glass-panel-hover ${cardBorder} transition-all duration-300`}
            >
              {/* Header Badge & Impact */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full border ${badgeBg} code-font`}>
                    #{idx + 1} {card.urgency} PRIORITY
                  </span>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-xl border ${impactColor} code-font`}>
                    {card.dollarImpact}
                  </span>
                </div>

                {/* Title & Subtitle */}
                <h3 className="text-base font-bold text-white leading-snug">
                  {card.title}
                </h3>
                <p className="text-xs font-semibold text-slate-400 mt-1">
                  {card.subtitle}
                </p>

                {/* Explanation */}
                <p className="text-xs text-slate-300 mt-3 leading-relaxed bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                  {card.explanation}
                </p>
              </div>

              {/* Execute Action Button */}
              <div className="mt-5 pt-3 border-t border-slate-800/80">
                <button
                  onClick={() => onExecuteAction(card)}
                  className={`w-full flex items-center justify-center space-x-2 text-xs font-bold py-2.5 px-4 rounded-xl transition shadow-md ${
                    isHigh
                      ? 'bg-rose-500 hover:bg-rose-400 text-slate-950 shadow-rose-900/40'
                      : isMedium
                      ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-amber-900/40'
                      : 'bg-emerald-400 hover:bg-emerald-300 text-slate-950 shadow-emerald-900/40'
                  } transform active:scale-95`}
                >
                  <Zap className="w-3.5 h-3.5 fill-current" />
                  <span>{card.actionLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
}
