import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { isSupabaseConfigured } from '../../lib/supabaseClient';
import { Button, ErrorBanner } from '../../components/common/UI';
import logoImg from '../../assets/butter-and-bloom-logo.png';

export function LoginPage() {
  const { user, isAdmin, authError, signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  if (user && isAdmin) {
    const dest = location.state?.from?.pathname || '/dashboard';
    return <Navigate to={dest} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signIn(email, password);
      const dest = location.state?.from?.pathname || '/dashboard';
      navigate(dest, { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-ivory px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-brand-border bg-brand-warm-white p-7 shadow-sm sm:p-10">
        <div className="text-center">
          <img
            src={logoImg}
            alt="Butter & Bloom Patisserie"
            className="mx-auto mb-3 h-24 w-auto object-contain"
          />
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-deep-rose">
            Administrator Portal
          </p>
        </div>

        <div className="my-6 h-px bg-brand-border" />

        <div className="mb-6 text-center">
          <h1 className="font-display text-3xl font-semibold text-brand-cocoa">Welcome Back</h1>
          <p className="mt-1 text-sm text-brand-muted">
            Sign in with your authorized administrator account.
          </p>
        </div>

        {!isSupabaseConfigured && (
          <ErrorBanner error="Supabase environment variables are missing. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to .env." />
        )}

        {(error || authError) && <ErrorBanner error={error || authError} />}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="mb-1.5 block text-xs font-semibold text-brand-cocoa">
              Email Address
            </label>
            <div className="flex min-h-[46px] items-center gap-2.5 rounded-lg border border-brand-border bg-white px-3.5 focus-within:border-brand-rose">
              <Mail className="h-4 w-4 shrink-0 text-brand-deep-rose" />
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                placeholder="admin@butterandbloom.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-transparent text-sm text-brand-ink outline-none placeholder:text-brand-muted/60"
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="admin-password" className="text-xs font-semibold text-brand-cocoa">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-xs font-medium text-brand-deep-rose hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="flex min-h-[46px] items-center gap-2.5 rounded-lg border border-brand-border bg-white px-3.5 focus-within:border-brand-rose">
              <LockKeyhole className="h-4 w-4 shrink-0 text-brand-deep-rose" />
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-transparent text-sm text-brand-ink outline-none placeholder:text-brand-muted/60"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((v) => !v)}
                className="p-1 text-brand-muted hover:text-brand-ink"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            size="lg"
            loading={loading}
            disabled={!isSupabaseConfigured}
            className="mt-2 w-full"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        <p className="mt-6 text-center text-[11px] text-brand-muted">
          Restricted to Butter &amp; Bloom Administrators. Public registration is disabled.
        </p>
      </div>
    </div>
  );
}
