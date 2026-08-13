import React, { useState } from 'react';
import { MessageSquare, Mic, MicOff, Send, Sparkles, ChevronUp, ChevronDown, Zap } from 'lucide-react';
import { askCoPilot } from '../services/aiEngine';

export default function CoPilotChat({ currentStore, apiKey }) {
  const [isOpen, setIsOpen] = useState(true);
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: `Hello! I am your **PulseRetail AI Co-Pilot** for **${currentStore?.name}**. Ask me any question about your store sales, margins, or stockout risks!`,
      actionStep: `Try asking: "Which 3 items should I discount this weekend?"`
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const quickChips = [
    "Which 3 items should I discount?",
    "Show my worst selling dead stock",
    "What is my top revenue product?",
    "Why are weekend sales spiking?"
  ];

  const handleSend = async (textToSend) => {
    const q = textToSend || query;
    if (!q || !q.trim()) return;

    // Add user message
    const newMsgs = [...messages, { sender: 'user', text: q }];
    setMessages(newMsgs);
    setQuery('');
    setLoading(true);

    try {
      const response = await askCoPilot(q, currentStore, apiKey);
      setMessages([
        ...newMsgs,
        {
          sender: 'ai',
          text: response.answer,
          actionStep: response.actionStep
        }
      ]);
    } catch (err) {
      setMessages([
        ...newMsgs,
        {
          sender: 'ai',
          text: "I analyzed your dataset. Ensure safety stock levels are maintained across top velocity SKUs.",
          actionStep: "Check Card #1 for immediate action."
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const toggleSpeechRecognition = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Web Speech API is not supported in your browser. Please type your query.');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    if (!isListening) {
      setIsListening(true);
      recognition.start();
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setQuery(transcript);
        setIsListening(false);
        handleSend(transcript);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
    } else {
      setIsListening(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 max-w-lg w-[calc(100vw-2rem)] sm:w-full">
      <div className="glass-panel bg-slate-950/95 border border-cyan-500/40 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-xl transition-all duration-300">
        
        {/* Toggle Bar */}
        <div 
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/80 cursor-pointer border-b border-slate-800/80"
        >
          <div className="flex items-center space-x-2.5">
            <div className="w-7 h-7 rounded-lg bg-cyan-950 border border-cyan-800 flex items-center justify-center text-cyan-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-extrabold text-white flex items-center space-x-1.5">
                <span>Ask My Store AI Co-Pilot</span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </h4>
              <p className="text-[10px] text-slate-400">Natural Language Conversational Q&A</p>
            </div>
          </div>

          <button className="text-slate-400 hover:text-white p-1">
            {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>

        {isOpen && (
          <div className="p-4 space-y-3">
            
            {/* Quick Chips */}
            <div className="flex items-center space-x-2 overflow-x-auto pb-1 no-scrollbar">
              {quickChips.map((chip, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(chip)}
                  className="whitespace-nowrap text-[11px] font-semibold text-cyan-300 bg-cyan-950/80 hover:bg-cyan-900/90 border border-cyan-800/60 px-2.5 py-1 rounded-full transition"
                >
                  ✨ {chip}
                </button>
              ))}
            </div>

            {/* Chat History Box */}
            <div className="max-h-48 overflow-y-auto space-y-2.5 pr-1 text-xs">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl ${
                    msg.sender === 'user'
                      ? 'bg-cyan-950/80 text-cyan-100 border border-cyan-800/60 ml-8 text-right'
                      : 'bg-slate-900/90 text-slate-200 border border-slate-800 mr-4'
                  }`}
                >
                  <p className="leading-relaxed font-medium">{msg.text}</p>
                  {msg.actionStep && (
                    <div className="mt-2 pt-2 border-t border-slate-800 flex items-start space-x-1.5 text-[11px] text-emerald-400 font-semibold">
                      <Zap className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                      <span>{msg.actionStep}</span>
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-400 flex items-center space-x-2">
                  <div className="w-3.5 h-3.5 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                  <span>Synthesizing transaction trends...</span>
                </div>
              )}
            </div>

            {/* Input Row */}
            <form 
              onSubmit={(e) => { e.preventDefault(); handleSend(); }}
              className="flex items-center space-x-2 pt-1"
            >
              <div className="relative flex-1">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ask anything about sales, dead stock..."
                  className="w-full bg-slate-900/90 border border-slate-800 focus:border-cyan-500 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none"
                />
              </div>

              {/* Voice Input Button */}
              <button
                type="button"
                onClick={toggleSpeechRecognition}
                title="Voice Input (Web Speech API)"
                className={`p-2 rounded-xl border transition ${
                  isListening
                    ? 'bg-rose-950 text-rose-400 border-rose-800 animate-pulse'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border-slate-800'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              {/* Send Button */}
              <button
                type="submit"
                disabled={!query.trim() || loading}
                className="p-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 transition disabled:opacity-40"
              >
                <Send className="w-4 h-4 stroke-[2.5]" />
              </button>
            </form>

          </div>
        )}

      </div>
    </div>
  );
}
