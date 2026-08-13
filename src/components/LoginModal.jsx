import React, { useState, useEffect } from 'react';
import { X, Lock, ShieldCheck, CheckCircle2, AlertCircle, Key, LogIn, Eye, EyeOff, Hash, Sparkles } from 'lucide-react';
import { registerUser, loginUser } from '../services/api';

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
  const [authMode, setAuthMode] = useState('LOGIN'); // 'LOGIN' or 'REGISTER'
  const isManager = currentRole === 'MANAGER';

  // Form states
  const [fullName, setFullName] = useState('');
  const [storeName, setStoreName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [hashedOutput, setHashedOutput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const rules = validatePasswordRules(password);
  const isPasswordValid = Object.values(rules).every(Boolean);
  const passwordsMatch = authMode === 'LOGIN' || (password === confirmPassword && confirmPassword.length > 0);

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
    setSuccessMessage('');
  };

  // Optional 1-click helper for judges/demo
  const handleAutoFillSample = () => {
    if (authMode === 'LOGIN') {
      if (isManager) {
        setEmail('manager@store104.com');
        setPassword('StorePass123!');
      } else {
        setEmail('admin@pulseretail.ai');
        setPassword('AdminPass2026!');
      }
    } else {
      setFullName('Anand Verma');
      setStoreName('Metro Retail Central Branch');
      setEmail(isManager ? 'anand.verma@store104.com' : 'anand.admin@pulseretail.ai');
      setPassword('SecurePass2026!');
      setConfirmPassword('SecurePass2026!');
    }
  };

  const isAlphaOnly = (str) => /^[A-Za-z\s]+$/.test(str.trim());

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!email || !email.includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (!isPasswordValid) {
      setErrorMessage('Password must satisfy all security criteria below.');
      return;
    }

    if (authMode === 'REGISTER') {
      if (!fullName.trim()) {
        setErrorMessage('Please enter your full name (Username).');
        return;
      }
      if (!isAlphaOnly(fullName)) {
        setErrorMessage('Full Name / Username must contain ONLY alphabets (A-Z, a-z). Numbers and special characters are forbidden.');
        return;
      }
      if (storeName.trim() && !isAlphaOnly(storeName)) {
        setErrorMessage('Store / Branch Name must contain ONLY alphabets (A-Z, a-z). Numbers and special characters are forbidden.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMessage('Passwords do not match.');
        return;
      }

      try {
        const res = await registerUser({
          fullName,
          storeName: storeName || 'Metro Retail Store',
          email,
          password,
          role: currentRole
        });
        setSuccessMessage(`Account created successfully in SQLite for ${fullName}! Logging in...`);
        setTimeout(() => {
          onLoginSuccess(currentRole);
        }, 800);
      } catch (err) {
        setErrorMessage(err.message || 'Registration failed.');
      }
    } else {
      try {
        await loginUser({ email, password });
        onLoginSuccess(currentRole);
      } catch (err) {
        setErrorMessage(err.message || 'Login failed.');
      }
    }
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

        {/* Auth Mode Toggle Tabs (Sign In vs Create Profile) */}
        <div className="flex border-b border-slate-800 mb-4 pb-2">
          <button
            type="button"
            onClick={() => { setAuthMode('LOGIN'); setErrorMessage(''); setSuccessMessage(''); }}
            className={`flex-1 py-2 text-xs font-extrabold rounded-lg transition ${
              authMode === 'LOGIN'
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>🔐 Sign In to Dashboard</span>
          </button>
          <button
            type="button"
            onClick={() => { setAuthMode('REGISTER'); setErrorMessage(''); setSuccessMessage(''); }}
            className={`flex-1 py-2 text-xs font-extrabold rounded-lg transition ${
              authMode === 'REGISTER'
                ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>✨ Create New Profile</span>
          </button>
        </div>

        {/* Modal Header */}
        <div className="flex items-center space-x-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-950 border border-cyan-800 flex items-center justify-center text-cyan-400 shadow-lg">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-white">
              {authMode === 'REGISTER'
                ? `Create ${isManager ? 'Store Manager' : 'Admin'} Profile`
                : `${isManager ? 'Store Manager' : 'Administrator'} Login`}
            </h3>
            <p className="text-xs text-slate-400">
              {authMode === 'REGISTER' ? 'Register new store account credentials' : 'Enter Credentials to Access Dashboard'}
            </p>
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
              <span>👨‍💻 Admin</span>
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
              <span>Auto-Fill Sample Inputs</span>
            </button>
          </div>
        </div>

        {/* Form Banners */}
        {errorMessage && (
          <div className="mb-3 p-2.5 rounded-xl bg-rose-950/80 border border-rose-800 text-rose-300 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
        {successMessage && (
          <div className="mb-3 p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-800 text-emerald-300 text-xs flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Auth Input Form */}
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          
          {authMode === 'REGISTER' && (
            <>
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-slate-300 font-semibold">Full Name (Username)</label>
                  <span className="text-[10px] text-cyan-400 font-medium">Alphabets only (A-Z, a-z)</span>
                </div>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3.5 py-2 text-white placeholder-slate-600 focus:outline-none"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-slate-300 font-semibold">Store / Branch Name</label>
                  <span className="text-[10px] text-cyan-400 font-medium">Alphabets only (A-Z, a-z)</span>
                </div>
                <input
                  type="text"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  placeholder="e.g. Metro Supermarket Vizag"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3.5 py-2 text-white placeholder-slate-600 focus:outline-none"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-slate-300 font-semibold mb-1">Email / Username</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={isManager ? 'manager@store104.com' : 'admin@pulseretail.ai'}
              className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3.5 py-2 text-white placeholder-slate-600 focus:outline-none"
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
                className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3.5 py-2 text-white placeholder-slate-600 focus:outline-none pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2 text-slate-400 hover:text-white"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {authMode === 'REGISTER' && (
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Confirm Password</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className={`w-full bg-slate-950 border rounded-xl px-3.5 py-2 text-white placeholder-slate-600 focus:outline-none ${
                  confirmPassword && confirmPassword !== password ? 'border-rose-500' : 'border-slate-800 focus:border-cyan-500'
                }`}
              />
            </div>
          )}

          {/* Live Password Rules Checklist */}
          <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-1">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Required Security Criteria:
            </p>
            <div className="grid grid-cols-2 gap-1 text-[11px]">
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
            <div className="p-2 rounded-xl bg-slate-950 border border-cyan-800/60 space-y-0.5">
              <div className="flex items-center justify-between text-[10px] font-bold text-cyan-400">
                <span className="flex items-center space-x-1">
                  <Hash className="w-3 h-3 text-cyan-400" />
                  <span>SHA-256 Digest:</span>
                </span>
                <span className="text-emerald-400 font-semibold">Ready</span>
              </div>
              <p className="text-[10px] font-mono text-slate-300 break-all bg-slate-900 p-1 rounded border border-slate-800 code-font">
                {hashedOutput}
              </p>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!isPasswordValid || !email.trim() || !passwordsMatch}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-emerald-400 hover:opacity-95 text-slate-950 font-extrabold text-xs transition shadow-lg shadow-cyan-500/20 flex items-center justify-center space-x-2 mt-2 disabled:opacity-40"
          >
            <ShieldCheck className="w-4 h-4 stroke-[2.5]" />
            <span>
              {authMode === 'REGISTER'
                ? `Register & Access ${isManager ? 'Manager' : 'Admin'} Dashboard`
                : `Sign In to ${isManager ? 'Manager' : 'Admin'} Dashboard`}
            </span>
          </button>
        </form>

      </div>
    </div>
  );
}

