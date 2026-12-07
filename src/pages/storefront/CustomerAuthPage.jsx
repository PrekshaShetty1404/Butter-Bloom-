import React, { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { LockKeyhole, Mail, Phone, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Button, Card, ErrorBanner } from '../../components/common/UI';
import logoImg from '../../assets/butter-and-bloom-logo.png';

export function CustomerAuthPage() {
  const { user, signInCustomer, signUpCustomer, sendPasswordReset } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  if (user) {
    const dest = location.state?.from?.pathname || '/account';
    return <Navigate to={dest} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await signInCustomer(email, password);
        toast.success('Welcome back to Butter & Bloom!');
        navigate('/account', { replace: true });
      } else if (mode === 'register') {
        if (password.length < 8) {
          throw new Error('Password must be at least 8 characters long.');
        }
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match.');
        }
        const res = await signUpCustomer({ fullName, email, phone, password });
        if (res.session) {
          toast.success('Account created! Welcome to Butter & Bloom.');
          navigate('/account', { replace: true });
        } else {
          setInfoMsg(
            'Account created! Please check your email inbox to confirm your email address, then sign in.'
          );
          setMode('login');
        }
      } else {
        await sendPasswordReset(email, '/reset-password');
        setInfoMsg('If an account exists for that email, a password reset link has been sent.');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <Card className="p-7 sm:p-9">
        <div className="text-center">
          <img src={logoImg} alt="Butter & Bloom" className="mx-auto mb-3 h-20 w-auto object-contain" />
          <h1 className="font-display text-3xl font-semibold text-brand-cocoa">
            {mode === 'login'
              ? 'Customer Sign In'
              : mode === 'register'
                ? 'Create Account'
                : 'Reset Password'}
          </h1>
          <p className="mt-1 text-xs text-brand-muted">
            {mode === 'login'
              ? 'Access your orders, saved addresses, wishlist, and custom cake quotes.'
              : mode === 'register'
                ? 'Register for faster checkout and celebration order tracking.'
                : 'We will email you a secure password recovery link.'}
          </p>
        </div>

        <div className="my-5 flex rounded-xl border border-brand-border bg-brand-ivory p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`flex-1 rounded-lg py-2 text-xs font-semibold ${
              mode === 'login' ? 'bg-brand-warm-white text-brand-deep-rose shadow-xs' : 'text-brand-muted'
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
            className={`flex-1 rounded-lg py-2 text-xs font-semibold ${
              mode === 'register' ? 'bg-brand-warm-white text-brand-deep-rose shadow-xs' : 'text-brand-muted'
            }`}
          >
            Create Account
          </button>
        </div>

        <ErrorBanner error={error} />
        {infoMsg && (
          <div className="mb-4 rounded-xl border border-success/30 bg-[#47745B]/10 p-3 text-xs text-[#355A45]">
            {infoMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-brand-cocoa">Full Name</label>
                <div className="flex min-h-[44px] items-center gap-2 rounded-lg border border-brand-border bg-white px-3">
                  <User className="h-4 w-4 text-brand-deep-rose" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full bg-transparent text-sm outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-brand-cocoa">Phone Number</label>
                <div className="flex min-h-[44px] items-center gap-2 rounded-lg border border-brand-border bg-white px-3">
                  <Phone className="h-4 w-4 text-brand-deep-rose" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 ..."
                    className="w-full bg-transparent text-sm outline-none"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-brand-cocoa">Email Address</label>
            <div className="flex min-h-[44px] items-center gap-2 rounded-lg border border-brand-border bg-white px-3">
              <Mail className="h-4 w-4 text-brand-deep-rose" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>
          </div>

          {mode !== 'forgot' && (
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-semibold text-brand-cocoa">Password</label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => setMode('forgot')}
                    className="text-xs font-medium text-brand-deep-rose hover:underline"
                  >
                    Forgot?
                  </button>
                )}
              </div>
              <div className="flex min-h-[44px] items-center gap-2 rounded-lg border border-brand-border bg-white px-3">
                <LockKeyhole className="h-4 w-4 text-brand-deep-rose" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'Minimum 8 characters' : 'Enter password'}
                  className="w-full bg-transparent text-sm outline-none"
                />
              </div>
            </div>
          )}

          {mode === 'register' && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-brand-cocoa">
                Confirm Password
              </label>
              <div className="flex min-h-[44px] items-center gap-2 rounded-lg border border-brand-border bg-white px-3">
                <LockKeyhole className="h-4 w-4 text-brand-deep-rose" />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full bg-transparent text-sm outline-none"
                />
              </div>
            </div>
          )}

          <Button type="submit" size="lg" loading={loading} className="w-full rounded-full">
            {mode === 'login'
              ? 'Sign In'
              : mode === 'register'
                ? 'Create Customer Account'
                : 'Send Reset Link'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
