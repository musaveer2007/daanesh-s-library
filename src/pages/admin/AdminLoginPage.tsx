import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useLibrary } from '../../context/LibraryContext';
import { Button } from '../../components/common/Button';

export const AdminLoginPage: React.FC = () => {
  const { adminUser, authLoading, adminLogin, isSupabaseConfigured } = useLibrary();
  const navigate = useNavigate();

  const [email, setEmail] = useState(
    !isSupabaseConfigured && import.meta.env.DEV ? 'admin@daaneshlibrary.com' : ''
  );
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!authLoading && adminUser) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);
    try {
      const res = await adminLogin(email, password);
      if (res.ok) {
        navigate('/admin', { replace: true });
      } else {
        setError(res.error || 'Unable to sign in.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <p className="editorial-label text-burgundy">Curator Desk</p>
      <h1 className="mt-2 font-serif text-3xl text-ink-primary">Administrator Sign In</h1>
      <p className="mt-2 text-sm text-ink-secondary">
        Restricted access for Daanesh Durriya to manage the catalogue, rental requests,
        returns, deposits, and journal entries.
      </p>

      <form onSubmit={handleSubmit} className="mt-7 space-y-5">
        <div>
          <label htmlFor="admin-email" className="editorial-label block">
            Administrator Email
          </label>
          <input
            id="admin-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@daaneshlibrary.com"
            className="editorial-input mt-2"
          />
        </div>

        <div>
          <label htmlFor="admin-password" className="editorial-label block">
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter administrator password"
            className="editorial-input mt-2"
          />
        </div>

        {error && (
          <p className="border border-burgundy/30 bg-burgundy-light/50 px-3.5 py-2.5 text-xs text-burgundy">
            {error}
          </p>
        )}

        <Button type="submit" variant="primary" size="lg" fullWidth disabled={submitting}>
          {submitting ? 'Verifying...' : 'Sign In to Admin Desk'}
        </Button>
      </form>

      {!isSupabaseConfigured && import.meta.env.DEV && (
        <div className="mt-6 border-t border-line pt-4 text-xs leading-relaxed text-ink-muted">
          Local preview mode active (Supabase env variables not yet configured in{' '}
          <code className="bg-surface px-1 py-0.5 text-[11px] text-ink-primary">.env.local</code>
          ). Sign in with <code className="text-ink-primary">admin@daaneshlibrary.com</code> and
          any 4+ character password to preview the Curator Desk.
        </div>
      )}
    </div>
  );
};

