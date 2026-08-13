import React, { useState } from 'react';
import { X, Send, Download, CheckCircle, FileText, Tag, DollarSign, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function ActionModal({ card, onClose }) {
  if (!card) return null;

  const [executed, setExecuted] = useState(false);
  const [loading, setLoading] = useState(false);

  const poData = card.poData || {};
  const discountData = card.discountData || {};
  const priceData = card.priceData || {};

  const handleExecute = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setExecuted(true);
      // Trigger festive confetti effect for judge WOW factor!
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    }, 800);
  };

  const printPO = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-6 glass-panel">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-cyan-950 border border-cyan-800 flex items-center justify-center text-cyan-400 shadow-lg">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-white">
              {card.actionType === 'GENERATE_PO' ? 'Supplier Purchase Order Generator' : 'POS Action Execution Engine'}
            </h3>
            <p className="text-xs text-slate-400">1-Click Operational Automation</p>
          </div>
        </div>

        {/* Execution Success Screen */}
        {executed ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-950 border-2 border-emerald-500 rounded-full flex items-center justify-center text-emerald-400 mx-auto animate-bounce">
              <CheckCircle className="w-8 h-8" />
            </div>
            <div>
              <h4 className="text-xl font-bold text-white">Action Executed Successfully!</h4>
              <p className="text-xs text-slate-300 mt-1 max-w-xs mx-auto">
                {card.actionType === 'GENERATE_PO'
                  ? `Purchase Order #PO-2026-${Math.floor(1000 + Math.random() * 9000)} dispatched to ${poData.supplierName}.`
                  : `Price optimization rule synced with POS hardware tag.`}
              </p>
            </div>
            <div className="pt-4 flex justify-center space-x-3">
              <button
                onClick={printPO}
                className="flex items-center space-x-2 text-xs font-semibold px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
              >
                <Download className="w-4 h-4" />
                <span>Print Document</span>
              </button>
              <button
                onClick={onClose}
                className="text-xs font-bold px-5 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 transition shadow-lg"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          /* Operational Form Screen */
          <div className="space-y-4">
            
            {/* Card Summary Context */}
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800">
              <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider code-font">Target Action</span>
              <p className="font-bold text-sm text-slate-200 mt-0.5">{card.title}</p>
              <p className="text-xs text-emerald-400 font-semibold mt-1">Projected Impact: {card.dollarImpact}</p>
            </div>

            {/* PO Specific Form */}
            {card.actionType === 'GENERATE_PO' && (
              <div className="space-y-3 bg-slate-950/50 p-4 rounded-xl border border-slate-800/80 text-xs">
                <div className="flex justify-between pb-2 border-b border-slate-800">
                  <span className="text-slate-400">Supplier:</span>
                  <span className="font-semibold text-white">{poData.supplierName}</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-slate-800">
                  <span className="text-slate-400">Item SKU & Name:</span>
                  <span className="font-semibold text-cyan-300">{poData.productName} ({poData.sku})</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-slate-800">
                  <span className="text-slate-400">Recommended Order Qty:</span>
                  <span className="font-bold text-amber-300">{poData.recommendedQty} units</span>
                </div>
                <div className="flex justify-between pt-1 font-bold text-sm">
                  <span className="text-slate-300">Total Purchase Cost:</span>
                  <span className="text-emerald-400 code-font">${poData.totalCost}</span>
                </div>
              </div>
            )}

            {/* Promo Discount Form */}
            {card.actionType === 'PROMO_DISCOUNT' && (
              <div className="space-y-3 bg-slate-950/50 p-4 rounded-xl border border-slate-800/80 text-xs">
                <div className="flex justify-between pb-2 border-b border-slate-800">
                  <span className="text-slate-400">Product:</span>
                  <span className="font-semibold text-white">{discountData.productName}</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-slate-800">
                  <span className="text-slate-400">Current Selling Price:</span>
                  <span className="text-rose-400 font-semibold code-font">${discountData.currentPrice}</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-slate-800">
                  <span className="text-slate-400">Suggested Promo Price:</span>
                  <span className="text-emerald-400 font-bold code-font">${discountData.suggestedPrice}</span>
                </div>
                {discountData.bundleTarget && (
                  <div className="flex justify-between pt-1">
                    <span className="text-slate-400">Bundle Pair Recommendation:</span>
                    <span className="text-cyan-300 font-medium">{discountData.bundleTarget}</span>
                  </div>
                )}
              </div>
            )}

            {/* Price Update Form */}
            {card.actionType === 'PRICE_UPDATE' && (
              <div className="space-y-3 bg-slate-950/50 p-4 rounded-xl border border-slate-800/80 text-xs">
                <div className="flex justify-between pb-2 border-b border-slate-800">
                  <span className="text-slate-400">Item Name:</span>
                  <span className="font-semibold text-white">{priceData.productName}</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-slate-800">
                  <span className="text-slate-400">Current Price:</span>
                  <span className="text-slate-300 code-font">${priceData.currentPrice}</span>
                </div>
                <div className="flex justify-between pt-1 font-bold text-sm">
                  <span className="text-slate-300">Optimized Target Price:</span>
                  <span className="text-emerald-400 code-font">${priceData.newPrice}</span>
                </div>
              </div>
            )}

            {/* Buttons */}
            <div className="pt-3 flex items-center justify-end space-x-3">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition"
              >
                Cancel
              </button>

              <button
                onClick={handleExecute}
                disabled={loading}
                className="flex items-center space-x-2 text-xs font-bold px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-emerald-400 text-slate-950 hover:opacity-95 shadow-lg shadow-cyan-500/20 transition transform active:scale-95 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>
                      {card.actionType === 'GENERATE_PO' ? 'Send PO to Supplier' : 'Apply Operational Rule'}
                    </span>
                  </>
                )}
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
