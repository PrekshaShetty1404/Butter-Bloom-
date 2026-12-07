import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/common/UI';

export function UnauthorizedPage() {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const handleBack = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-ivory px-4">
      <div className="max-w-md rounded-2xl border border-brand-border bg-brand-warm-white p-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#A33D42]/10 text-error">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="font-display text-3xl font-semibold text-brand-cocoa">Access Restricted</h1>
        <p className="mt-2 text-sm text-brand-muted">
          Your account is not authorized to access the Butter &amp; Bloom Admin Panel. Contact the bakery owner if you require administrator access.
        </p>
        <Button onClick={handleBack} className="mt-6 w-full">
          Sign Out &amp; Return to Login
        </Button>
      </div>
    </div>
  );
}
