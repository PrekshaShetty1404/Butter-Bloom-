import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LockKeyhole } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Button, ErrorBanner } from '../../components/common/UI';
import logoImg from '../../assets/butter-and-bloom-logo.png';

export function ResetPasswordPage() {
  const { updatePassword } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await updatePassword(password);
      toast.success('Password updated successfully.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to update password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-ivory px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-brand-border bg-brand-warm-white p-7 shadow-sm sm:p-10">
        <img src={logoImg} alt="Butter & Bloom" className="mx-auto mb-4 h-20 w-auto object-contain" />
        <h1 className="text-center font-display text-3xl font-semibold text-brand-cocoa">
          Set New Password
        </h1>
        <p className="mt-1 text-center text-sm text-brand-muted">
          Choose a strong password for your administrator account.
        </p>

        <div className="my-6 h-px bg-brand-border" />
        {error && <ErrorBanner error={error} />}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="new-pw" className="mb-1.5 block text-xs font-semibold text-brand-cocoa">
              New Password
            </label>
            <div className="flex min-h-[46px] items-center gap-2.5 rounded-lg border border-brand-border bg-white px-3.5">
              <LockKeyhole className="h-4 w-4 text-brand-deep-rose" />
              <input
                id="new-pw"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>
          </div>
          <div>
            <label htmlFor="confirm-pw" className="mb-1.5 block text-xs font-semibold text-brand-cocoa">
              Confirm Password
            </label>
            <div className="flex min-h-[46px] items-center gap-2.5 rounded-lg border border-brand-border bg-white px-3.5">
              <LockKeyhole className="h-4 w-4 text-brand-deep-rose" />
              <input
                id="confirm-pw"
                type="password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Re-enter password"
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>
          </div>
          <Button type="submit" loading={loading} className="w-full" size="lg">
            Update Password
          </Button>
        </form>
      </div>
    </div>
  );
}
