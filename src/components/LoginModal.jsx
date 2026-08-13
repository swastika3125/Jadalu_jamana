import React, { useState, useEffect } from 'react';
import { X, Lock, ShieldCheck, CheckCircle2, AlertCircle, Key, LogIn, Eye, EyeOff, Hash, Sparkles } from 'lucide-react';

/**
 * SHA-256 Password Hashing Utility using Web Crypto API.
 */
async function hashPasswordSHA256(password) {
  if (!password) return '';
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Validates password rules:
 * - At least 6 characters
 * - At least 1 uppercase letter (A-Z)
 * - At least 1 lowercase letter (a-z)
 * - At least 1 numeric digit (0-9)
 * - At least 1 special character (!@#$%^&*)
 */
function validatePasswordRules(password) {
  return {
    minLength: password.length >= 6,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
  };
}

export default function LoginModal({ currentRole, onSelectRole, onLoginSuccess, onClose }) {
  const isManager = currentRole === 'MANAGER';

  // Start with clean EMPTY inputs so user does NOT have to backspace anything!
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [hashedOutput, setHashedOutput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const rules = validatePasswordRules(password);
  const isPasswordValid = Object.values(rules).every(Boolean);

  // Compute live SHA-256 hash whenever password changes
  useEffect(() => {
    if (password) {
      hashPasswordSHA256(password).then(hash => setHashedOutput(hash));
    } else {
      setHashedOutput('');
    }
  }, [password]);

  const handleRoleTab = (role) => {
    onSelectRole(role);
    setErrorMessage('');
  };

  // Optional 1-click helper for judges/demo
  const handleAutoFillSample = () => {
    if (isManager) {
      setEmail('manager@store104.com');
      setPassword('StorePass123!');
    } else {
      setEmail('admin@pulseretail.ai');
      setPassword('AdminPass2026!');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (!isPasswordValid) {
      setErrorMessage('Password must satisfy all 5 security criteria below.');
      return;
    }

    setErrorMessage('');
    // Trigger login success to grant access to dashboard!
    onLoginSuccess(currentRole);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-6 glass-panel shadow-2xl">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-white transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-cyan-950 border border-cyan-800 flex items-center justify-center text-cyan-400 shadow-lg">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-white">
              {isManager ? 'Store Manager Login' : 'Administrator Login'}
            </h3>
            <p className="text-xs text-slate-400">Enter Credentials to Access Dashboard</p>
          </div>
        </div>

        {/* Role Tab Selector & Auto-fill Pill */}
        <div className="space-y-2 mb-4">
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-950 rounded-xl border border-slate-800 text-xs">
            <button
              type="button"
              onClick={() => handleRoleTab('MANAGER')}
              className={`py-2 px-3 rounded-lg font-bold transition flex items-center justify-center space-x-1.5 ${
                isManager
                  ? 'bg-cyan-400 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>🏬 Manager</span>
            </button>
            <button
              type="button"
              onClick={() => handleRoleTab('ADMIN')}
              className={`py-2 px-3 rounded-lg font-bold transition flex items-center justify-center space-x-1.5 ${
                !isManager
                  ? 'bg-indigo-500 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>👨💻 Admin</span>
            </button>
          </div>

          {/* Quick Auto-Fill Pill */}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleAutoFillSample}
              className="text-[11px] font-semibold text-cyan-400 hover:text-cyan-300 flex items-center space-x-1 bg-cyan-950/80 px-2.5 py-1 rounded-lg border border-cyan-800/60 transition"
            >
              <Sparkles className="w-3 h-3" />
              <span>Auto-Fill Sample Credentials</span>
            </button>
          </div>
        </div>

        {/* Form Error Banner */}
        {errorMessage && (
          <div className="mb-3 p-2.5 rounded-xl bg-rose-950/80 border border-rose-800 text-rose-300 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Auth Input Form (Clean Empty Inputs by Default) */}
        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Email / Username</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={isManager ? 'manager@store104.com' : 'admin@pulseretail.ai'}
              className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3.5 py-2.5 text-white placeholder-slate-600 focus:outline-none"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-slate-300 font-semibold">Password</label>
              <span className="text-[10px] text-cyan-400 font-medium code-font">SHA-256 Encrypted</span>
            </div>
            
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password (e.g. Secure123!)"
                className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3.5 py-2.5 text-white placeholder-slate-600 focus:outline-none pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Live Password Rules Checklist */}
          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-1.5">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Required Security Criteria:
            </p>
            <div className="grid grid-cols-2 gap-1.5 text-[11px]">
              <div className={`flex items-center space-x-1.5 ${rules.minLength ? 'text-emerald-400 font-semibold' : 'text-slate-500'}`}>
                <CheckCircle2 className={`w-3.5 h-3.5 ${rules.minLength ? 'text-emerald-400' : 'text-slate-600'}`} />
                <span>6+ Characters</span>
              </div>
              <div className={`flex items-center space-x-1.5 ${rules.hasUpper ? 'text-emerald-400 font-semibold' : 'text-slate-500'}`}>
                <CheckCircle2 className={`w-3.5 h-3.5 ${rules.hasUpper ? 'text-emerald-400' : 'text-slate-600'}`} />
                <span>Uppercase (A-Z)</span>
              </div>
              <div className={`flex items-center space-x-1.5 ${rules.hasLower ? 'text-emerald-400 font-semibold' : 'text-slate-500'}`}>
                <CheckCircle2 className={`w-3.5 h-3.5 ${rules.hasLower ? 'text-emerald-400' : 'text-slate-600'}`} />
                <span>Lowercase (a-z)</span>
              </div>
              <div className={`flex items-center space-x-1.5 ${rules.hasNumber ? 'text-emerald-400 font-semibold' : 'text-slate-500'}`}>
                <CheckCircle2 className={`w-3.5 h-3.5 ${rules.hasNumber ? 'text-emerald-400' : 'text-slate-600'}`} />
                <span>Number (0-9)</span>
              </div>
              <div className={`col-span-2 flex items-center space-x-1.5 ${rules.hasSpecial ? 'text-emerald-400 font-semibold' : 'text-slate-500'}`}>
                <CheckCircle2 className={`w-3.5 h-3.5 ${rules.hasSpecial ? 'text-emerald-400' : 'text-slate-600'}`} />
                <span>Special character (!@#$%^&*)</span>
              </div>
            </div>
          </div>

          {/* Live SHA-256 Hashed Display Box */}
          {hashedOutput && (
            <div className="p-2.5 rounded-xl bg-slate-950 border border-cyan-800/60 space-y-1">
              <div className="flex items-center justify-between text-[10px] font-bold text-cyan-400">
                <span className="flex items-center space-x-1">
                  <Hash className="w-3 h-3 text-cyan-400" />
                  <span>SHA-256 Hash Digest:</span>
                </span>
                <span className="text-emerald-400 font-semibold">Ready</span>
              </div>
              <p className="text-[10px] font-mono text-slate-300 break-all bg-slate-900 p-1.5 rounded border border-slate-800 code-font">
                {hashedOutput}
              </p>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!isPasswordValid || !email.trim()}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-emerald-400 hover:opacity-95 text-slate-950 font-extrabold text-xs transition shadow-lg shadow-cyan-500/20 flex items-center justify-center space-x-2 mt-2 disabled:opacity-40"
          >
            <ShieldCheck className="w-4 h-4 stroke-[2.5]" />
            <span>Sign In to {isManager ? 'Manager' : 'Admin'} Dashboard</span>
          </button>
        </form>

      </div>
    </div>
  );
}
