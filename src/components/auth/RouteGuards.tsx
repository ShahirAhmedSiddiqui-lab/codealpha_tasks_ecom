import React, { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { KeyRound, Loader2, ShieldCheck } from 'lucide-react';
import { BloopLogo } from '../../components/common/BloopLogo';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm text-slate-500">
        Loading account...
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  return <>{children}</>;
}

export function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, loading, adminStatus, claimAdmin, loginWithAdminPasscode } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('Hamza Store Manager');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user && user.role !== 'admin') {
      showToast('Admin access required', 'error');
    }
  }, [loading, user, showToast]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F7FA] text-sm text-slate-500">
        Verifying permissions...
      </div>
    );
  }

  if (user && user.role === 'admin') {
    return <>{children}</>;
  }

  if (user && user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  // First-run Admin Setup (when no admin exists and ADMIN_PASSCODE isn't set)
  if (!adminStatus.hasAdmin && !adminStatus.envPasscodeActive) {
    const handleClaim = async (e: React.FormEvent) => {
      e.preventDefault();
      setError('');
      setSubmitting(true);
      try {
        await claimAdmin(name, email, password);
        showToast('Store Admin account created!');
        navigate('/admin');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to create admin');
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#E5E9F0] bloop-card-shadow p-6 sm:p-8 space-y-5">
          <div className="flex flex-col items-center text-center space-y-2">
            <BloopLogo size="md" showTagline />
            <div className="w-11 h-11 rounded-full bg-blue-50 text-[#1E6BFF] flex items-center justify-center mt-2">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="font-display font-bold text-xl text-[#0A1A3A]">Claim Store Admin</h1>
            <p className="text-xs text-slate-500 leading-relaxed">
              First-run setup: create the primary Bloop administrator account. This locks automatically once claimed.
            </p>
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 text-red-700 px-3.5 py-2.5 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleClaim} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Admin Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-[#E5E9F0] text-sm focus:outline-none focus:border-[#1E6BFF]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Admin Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="hamza@bloop.pk"
                className="w-full h-11 px-3.5 rounded-xl border border-[#E5E9F0] text-sm focus:outline-none focus:border-[#1E6BFF]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 8 chars, 1 letter & 1 number"
                className="w-full h-11 px-3.5 rounded-xl border border-[#E5E9F0] text-sm focus:outline-none focus:border-[#1E6BFF]"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-xl bloop-gradient text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Create Admin Account
            </button>
          </form>

          <p className="text-center text-xs text-slate-500">
            <Link to="/" className="text-[#1E6BFF] font-semibold hover:underline">
              Return to Storefront
            </Link>
          </p>
        </div>
      </div>
    );
  }

  // Env Passcode gate if configured
  if (adminStatus.envPasscodeActive) {
    const handlePasscode = async (e: React.FormEvent) => {
      e.preventDefault();
      setError('');
      setSubmitting(true);
      try {
        await loginWithAdminPasscode(passcode);
        showToast('Admin authenticated');
        navigate('/admin');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Invalid passcode');
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#E5E9F0] p-6 sm:p-8 space-y-5">
          <div className="flex flex-col items-center text-center space-y-2">
            <BloopLogo size="md" showTagline />
            <KeyRound className="w-7 h-7 text-[#1E6BFF] mt-2" />
            <h1 className="font-display font-bold text-xl text-[#0A1A3A]">Admin Passcode</h1>
          </div>
          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 text-red-700 px-3.5 py-2.5 text-sm">
              {error}
            </div>
          )}
          <form onSubmit={handlePasscode} className="space-y-4">
            <input
              type="password"
              required
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter admin passcode"
              className="w-full h-11 px-3.5 rounded-xl border border-[#E5E9F0] text-sm"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-xl bloop-gradient text-white font-semibold text-sm cursor-pointer"
            >
              Unlock Admin Console
            </button>
          </form>
        </div>
      </div>
    );
  }

  return <Navigate to="/login" state={{ from: '/admin' }} replace />;
}
