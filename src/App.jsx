import React, { useState } from 'react';
import Navbar from './components/Navbar';
import UploadHero from './components/UploadHero';
import StoreManagerView from './components/StoreManagerView';
import AdminView from './components/AdminView';
import ActionModal from './components/ActionModal';
import CoPilotChat from './components/CoPilotChat';
import ApiKeyModal from './components/ApiKeyModal';
import LoginModal from './components/LoginModal';
import { SAMPLE_STORES } from './data/sampleData';
import { Lock, Sparkles, LogIn, ShieldCheck, UserCheck, Key, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentRole, setCurrentRole] = useState('MANAGER'); // 'MANAGER' or 'ADMIN'
  const [currentStore, setCurrentStore] = useState(SAMPLE_STORES[0]);
  const [selectedCardForModal, setSelectedCardForModal] = useState(null);
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [apiKey, setApiKey] = useState('');

  // Triggers the Username & Password Form modal pre-selected for chosen role
  const handleOpenRoleLogin = (role) => {
    setCurrentRole(role);
    setIsLoginModalOpen(true);
  };

  // Called ONLY when the user submits valid Email & Password in the Login Modal
  const handleAuthSuccess = (role) => {
    setCurrentRole(role);
    setIsAuthenticated(true);
    setIsLoginModalOpen(false);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 font-sans pb-24 selection:bg-cyan-500 selection:text-white">
      
      {/* Navigation Header */}
      <Navbar
        isAuthenticated={isAuthenticated}
        currentStore={currentStore}
        currentRole={currentRole}
        onSelectRole={(role) => handleOpenRoleLogin(role)}
        onSelectStore={(store) => setCurrentStore(store)}
        onResetToUpload={() => setCurrentStore(null)}
        onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
        onOpenLoginModal={() => setIsLoginModalOpen(true)}
        onLogout={handleLogout}
        hasApiKey={Boolean(apiKey)}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        
        {!isAuthenticated ? (
          /* Initial Landing Gate: Username & Password Login Required */
          <div className="py-12 px-4 max-w-xl mx-auto text-center animate-fade-in">
            
            {/* Header Badge */}
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-cyan-950/80 border border-cyan-800/60 text-cyan-300 text-xs font-semibold mb-6 shadow-inner">
              <Lock className="w-3.5 h-3.5 text-cyan-400" />
              <span>Authentication Credentials Required</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-b from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
              Welcome to <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-emerald-400 bg-clip-text text-transparent">PulseRetail.AI</span>
            </h1>
            
            <p className="mt-3 text-sm text-slate-400 max-w-md mx-auto">
              Please enter your username and password below to log in as Store Manager or Administrator.
            </p>

            {/* Role Login Trigger Buttons */}
            <div className="mt-8 space-y-3.5 text-left">
              
              {/* Store Manager Login Button */}
              <button
                onClick={() => handleOpenRoleLogin('MANAGER')}
                className="w-full p-4 rounded-2xl bg-slate-900/90 hover:bg-slate-900 border border-slate-800 hover:border-cyan-500/80 glass-panel glass-panel-hover transition group flex items-center justify-between"
              >
                <div className="flex items-center space-x-3.5">
                  <div className="w-12 h-12 rounded-xl bg-cyan-950/80 border border-cyan-800 flex items-center justify-center text-2xl shadow-lg">
                    🏬
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="font-extrabold text-base text-white group-hover:text-cyan-300 transition">Store Manager Login</h3>
                      <span className="text-[10px] font-bold text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800 code-font">Manager</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Enter username & password for sales history, ML forecasts, risk alerts.
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 text-cyan-400 group-hover:translate-x-1 transition shrink-0" />
              </button>

              {/* Administrator Login Button */}
              <button
                onClick={() => handleOpenRoleLogin('ADMIN')}
                className="w-full p-4 rounded-2xl bg-slate-900/90 hover:bg-slate-900 border border-slate-800 hover:border-indigo-500/80 glass-panel glass-panel-hover transition group flex items-center justify-between"
              >
                <div className="flex items-center space-x-3.5">
                  <div className="w-12 h-12 rounded-xl bg-indigo-950/80 border border-indigo-800 flex items-center justify-center text-2xl shadow-lg">
                    👨💻
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="font-extrabold text-base text-white group-hover:text-indigo-300 transition">Administrator Login</h3>
                      <span className="text-[10px] font-bold text-indigo-300 bg-indigo-950 px-2 py-0.5 rounded border border-indigo-800 code-font">Admin</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Enter credentials for dataset stats, model training, & accuracy metrics.
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 text-indigo-400 group-hover:translate-x-1 transition shrink-0" />
              </button>

            </div>

            {/* Direct Login Form Trigger Button */}
            <div className="mt-6 pt-6 border-t border-slate-800/80">
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-emerald-400 hover:opacity-95 text-slate-950 font-extrabold text-xs transition shadow-lg shadow-cyan-500/20 flex items-center justify-center space-x-2"
              >
                <ShieldCheck className="w-4 h-4 stroke-[2.5]" />
                <span>Enter Email & Password (SHA-256 Hashed)</span>
              </button>
            </div>

          </div>
        ) : !currentStore ? (
          /* Upload Hero Screen */
          <UploadHero onStoreLoaded={(store) => setCurrentStore(store)} />
        ) : currentRole === 'ADMIN' ? (
          /* Admin Dashboard */
          <AdminView
            currentStore={currentStore}
            onStoreUpdated={(updatedStore) => setCurrentStore(updatedStore)}
          />
        ) : (
          /* Store Manager Dashboard */
          <StoreManagerView
            currentStore={currentStore}
            onExecuteAction={(card) => setSelectedCardForModal(card)}
          />
        )}

      </main>

      {/* Sticky Bottom Conversational Chat Co-Pilot */}
      {isAuthenticated && currentStore && (
        <CoPilotChat currentStore={currentStore} apiKey={apiKey} />
      )}

      {/* 1-Click Operational Modal */}
      {selectedCardForModal && (
        <ActionModal
          card={selectedCardForModal}
          onClose={() => setSelectedCardForModal(null)}
        />
      )}

      {/* API Key Modal */}
      {isApiKeyModalOpen && (
        <ApiKeyModal
          apiKey={apiKey}
          onSave={(key) => setApiKey(key)}
          onClose={() => setIsApiKeyModalOpen(false)}
        />
      )}

      {/* Login & Password Validation Modal */}
      {isLoginModalOpen && (
        <LoginModal
          currentRole={currentRole}
          onSelectRole={(role) => setCurrentRole(role)}
          onLoginSuccess={(role) => handleAuthSuccess(role)}
          onClose={() => setIsLoginModalOpen(false)}
        />
      )}

    </div>
  );
}
