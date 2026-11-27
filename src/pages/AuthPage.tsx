import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { Lock, Mail, User, ArrowRight, ShieldAlert } from 'lucide-react';

export const AuthPage: React.FC = () => {
  const { signIn, signUp, mockMode, setMockRole, profile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const from = (location.state as any)?.from?.pathname || '/account';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (isSignUp) {
      const res = await signUp(email, password, fullName);
      setLoading(false);
      if (res.success) {
        navigate(from, { replace: true });
      } else {
        setError(res.error || 'Sign up failed');
      }
    } else {
      const res = await signIn(email, password);
      setLoading(false);
      if (res.success) {
        navigate(from, { replace: true });
      } else {
        setError(res.error || 'Invalid email or password');
      }
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          {isSignUp ? 'Create NOVA Account' : 'Welcome Back'}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          {isSignUp ? 'Enter your details to register a new account' : 'Sign in to access your orders, wishlist, and profile'}
        </p>
      </div>

      {mockMode && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs space-y-2">
          <div className="flex items-center gap-2 font-semibold">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>Supabase Mock Preview Mode</span>
          </div>
          <p>Supabase credentials are not configured. You can test customer or admin roles instantly:</p>
          <div className="flex gap-2 pt-1">
            <button
              onClick={() => { setMockRole('customer'); navigate('/account'); }}
              className="px-3 py-1.5 bg-amber-200 dark:bg-amber-900 rounded-lg font-medium text-xs hover:opacity-90"
            >
              Simulate Customer
            </button>
            <button
              onClick={() => { setMockRole('admin'); navigate('/admin'); }}
              className="px-3 py-1.5 bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 rounded-lg font-medium text-xs hover:opacity-90"
            >
              Simulate Admin
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white dark:bg-neutral-900 p-8 rounded-3xl border border-[var(--border-color)] shadow-sm space-y-5">
        {isSignUp && (
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Full Name</label>
            <div className="relative">
              <User className="absolute left-4 top-3 w-5 h-5 text-neutral-400" />
              <input
                type="text"
                required
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                placeholder="Aditya Ram"
                className="w-full bg-neutral-50 dark:bg-neutral-800 border border-[var(--border-color)] rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-4 top-3 w-5 h-5 text-neutral-400" />
            <input
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full bg-neutral-50 dark:bg-neutral-800 border border-[var(--border-color)] rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Password</label>
          <div className="relative">
            <Lock className="absolute left-4 top-3 w-5 h-5 text-neutral-400" />
            <input
              type="password"
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-neutral-50 dark:bg-neutral-800 border border-[var(--border-color)] rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 py-3.5 rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
        >
          <span>{isSignUp ? 'Create Account' : 'Sign In'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <div className="text-center pt-2">
          <button
            type="button"
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline"
          >
            {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
          </button>
        </div>
      </form>
    </div>
  );
};
