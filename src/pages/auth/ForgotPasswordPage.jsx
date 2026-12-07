import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button, ErrorBanner } from '../../components/common/UI';
import logoImg from '../../assets/butter-and-bloom-logo.png';

export function ForgotPasswordPage() {
  const { sendPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await sendPasswordReset(email);
      setSent(true);
    } catch (err) {
      setError(err.message || 'Unable to send password recovery email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-ivory px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-brand-border bg-brand-warm-white p-7 shadow-sm sm:p-10">
        <img src={logoImg} alt="Butter & Bloom" className="mx-auto mb-4 h-20 w-auto object-contain" />
        <h1 className="text-center font-display text-3xl font-semibold text-brand-cocoa">
          Reset Password
        </h1>
        <p className="mt-1.5 text-center text-sm text-brand-muted">
          Enter your administrator email to receive a secure recovery link.
        </p>

        <div className="my-6 h-px bg-brand-border" />

        {error && <ErrorBanner error={error} />}

        {sent ? (
          <div className="rounded-xl border border-success/30 bg-[#47745B]/10 p-4 text-center">
            <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-success" />
            <p className="text-sm font-semibold text-brand-ink">Recovery Link Requested</p>
            <p className="mt-1 text-xs text-brand-muted">
              If an account exists for <span className="font-medium">{email}</span>, check your inbox for password reset instructions.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="reset-email" className="mb-1.5 block text-xs font-semibold text-brand-cocoa">
                Administrator Email
              </label>
              <div className="flex min-h-[46px] items-center gap-2.5 rounded-lg border border-brand-border bg-white px-3.5 focus-within:border-brand-rose">
                <Mail className="h-4 w-4 shrink-0 text-brand-deep-rose" />
                <input
                  id="reset-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@butterandbloom.in"
                  className="w-full bg-transparent text-sm text-brand-ink outline-none"
                />
              </div>
            </div>
            <Button type="submit" loading={loading} className="w-full" size="lg">
              Send Recovery Email
            </Button>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-deep-rose hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
