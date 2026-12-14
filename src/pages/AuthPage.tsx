import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Zap, LayoutDashboard, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ArmLogo } from '../components/Logo';

export function AuthPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login, register, loginDemo } = useStore();

  const [mode, setMode] = useState<'login' | 'register'>(
    searchParams.get('mode') === 'register' ? 'register' : 'login'
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const signedIn = await login(email, password);
        navigate(signedIn.role === 'admin' ? '/admin' : '/');
      } else {
        await register(name, email, password);
        navigate('/');
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickDemo = async (persona: 'shopper' | 'admin') => {
    setError('');
    setSubmitting(true);
    try {
      await loginDemo(persona);
      navigate(persona === 'admin' ? '/admin' : '/');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 space-y-6">
      <div className="text-center">
        <ArmLogo variant="light" />
      </div>

      <div className="bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-7 shadow-lg space-y-5">
        <div className="flex rounded-xl bg-[#F7F6F2] dark:bg-zinc-900 p-1 text-xs font-display font-bold border border-[#E6E3DC] dark:border-zinc-800">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`flex-1 py-2 rounded-lg transition-colors ${
              mode === 'login' ? 'bg-white dark:bg-[#121216] text-[#141413] dark:text-white shadow-2xs' : 'text-[#6B6860] dark:text-zinc-400'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`flex-1 py-2 rounded-lg transition-colors ${
              mode === 'register' ? 'bg-white dark:bg-[#121216] text-[#141413] dark:text-white shadow-2xs' : 'text-[#6B6860] dark:text-zinc-400'
            }`}
          >
            Create Account ($25 Bonus)
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs font-semibold text-red-700 dark:text-red-300"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          {mode === 'register' && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-bold mb-1">
                Your Full Name *
              </label>
              <input
                id="auth-name"
                type="text"
                required
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="First and last name"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 focus:outline-none focus:border-[#A16207]"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-bold mb-1">
              Email Address *
            </label>
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 focus:outline-none focus:border-[#A16207]"
            />
          </div>

          <div>
            <label htmlFor="auth-pass" className="block text-xs font-bold mb-1">
              Password *
            </label>
            <div className="relative">
              <input
                id="auth-pass"
                type={showPass ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full min-h-[44px] pl-3.5 pr-11 py-2.5 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 focus:outline-none focus:border-[#A16207]"
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                aria-label={showPass ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#6B6860] hover:text-[#141413] dark:hover:text-zinc-200"
              >
                {showPass ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[46px] py-3 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 disabled:opacity-50 text-white font-display font-bold text-sm shadow-xs transition-colors"
          >
            {submitting
              ? 'Signing in...'
              : mode === 'login'
              ? 'Continue to ARM Store'
              : 'Create Your ARM Account'}
          </button>
        </form>

        {/* Instant 1-Click Evaluation Personas */}
        <div className="pt-4 border-t border-[#E6E3DC] dark:border-zinc-800 space-y-2.5">
          <p className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-[#6B6860] text-center">
            Instant 1-Click Demo Personas
          </p>

          <button
            type="button"
            onClick={() => handleQuickDemo('shopper')}
            className="w-full py-2.5 px-4 rounded-xl bg-[#FEF9EC] dark:bg-amber-500/15 hover:bg-amber-100/80 dark:hover:bg-amber-500/25 border border-[#F3E1B0] dark:border-amber-500/30 text-[#A16207] dark:text-amber-300 font-display font-bold text-xs flex items-center justify-center gap-2 transition-colors"
          >
            <Zap className="w-4 h-4 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
            <span>Alex Mercer — ARM Prime Shopper ($125 Wallet + Sample Orders)</span>
          </button>

          <button
            type="button"
            onClick={() => handleQuickDemo('admin')}
            className="w-full py-2.5 px-4 rounded-xl bg-[#F7F6F2] dark:bg-zinc-800/80 hover:bg-[#E6E3DC]/70 dark:hover:bg-zinc-800 border border-[#E6E3DC] dark:border-zinc-700 text-[#141413] dark:text-zinc-200 font-display font-bold text-xs flex items-center justify-center gap-2 transition-colors"
          >
            <LayoutDashboard className="w-4 h-4 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
            <span>Sarah Chen — ARM Seller Central &amp; Inventory Admin</span>
          </button>
        </div>

        <p className="text-[11px] text-[#6B6860] flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
          <span>Protected by scrypt hashing &amp; HMAC-SHA256 session tokens</span>
        </p>
      </div>
    </div>
  );
}
