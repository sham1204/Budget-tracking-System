import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AuthLayout } from '../components/layouts/AuthLayout';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useToast } from '../components/ui/Toast';
import { Mail, Lock, LogIn, Sparkles, ShieldAlert, ArrowRight } from 'lucide-react';

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [unverifiedInfo, setUnverifiedInfo] = useState(null); // { email } when account needs OTP

  // Check if query params has session expired notice
  const queryParams = new URLSearchParams(location.search);
  const sessionExpired = queryParams.get('session_expired');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter both email and password');
      return;
    }

    setIsLoading(true);
    setError('');
    setUnverifiedInfo(null);

    const res = await login(email.trim(), password);
    setIsLoading(false);

    if (res.success) {
      toast.success(`Welcome back, ${res.user?.name || 'User'}!`);
      navigate('/dashboard');
    } else if (res.isUnverified) {
      setUnverifiedInfo({ email: res.email || email.trim() });
    } else {
      setError(res.message);
    }
  };

  const handleFillDemo = async () => {
    setEmail('demo@spendwise.com');
    setPassword('Demo@12345');
    setIsLoading(true);
    setError('');
    setUnverifiedInfo(null);

    const res = await login('demo@spendwise.com', 'Demo@12345');
    setIsLoading(false);

    if (res.success) {
      toast.success('Logged in as Demo User with full sample finance data!');
      navigate('/dashboard');
    } else if (res.isUnverified) {
      setUnverifiedInfo({ email: res.email || 'demo@spendwise.com' });
    } else {
      setError(res.message);
    }
  };

  return (
    <AuthLayout
      title="Welcome Back 👋"
      subtitle="Sign in to your SpendWise personal financial account"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {sessionExpired && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
            ⚠️ Your session has expired. Please sign in again.
          </div>
        )}

        {/* Unverified Email Warning Banner */}
        {unverifiedInfo && (
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2.5">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-amber-300">Email Not Verified</p>
                <p className="text-[11px] text-amber-300/80 mt-0.5 leading-relaxed">
                  Your account (<strong>{unverifiedInfo.email}</strong>) is registered but not yet verified. Please verify your email to continue.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                navigate(`/register?email=${encodeURIComponent(unverifiedInfo.email)}&step=otp`)
              }
              className="w-full py-2 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              Verify Email Now
            </button>
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium">
            ⚠️ {error}
          </div>
        )}

        {/* Demo Quick Fill Banner */}
        <div className="p-3.5 rounded-2xl bg-brand-500/10 border border-brand-500/30 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-brand-500/20 text-brand-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-slate-100 block">
                Instant Demo Access
              </span>
              <span className="text-[11px] text-slate-400">
                demo@spendwise.com
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleFillDemo}
            disabled={isLoading}
            className="py-1 px-3 rounded-lg bg-brand-500 hover:bg-brand-600 text-slate-950 font-bold text-xs shadow-sm transition-all active:scale-95 shrink-0"
          >
            One-Click Login
          </button>
        </div>

        <Input
          label="Email Address"
          type="email"
          placeholder="e.g. sham@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError('');
          }}
          icon={Mail}
          required
        />

        <Input
          label="Password"
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError('');
          }}
          icon={Lock}
          required
        />

        {/* Remember Me & Forgot Password */}
        <div className="flex items-center justify-between text-xs pt-1">
          <label className="flex items-center gap-2 text-slate-400 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded bg-slate-900 border-slate-700 text-brand-500 focus:ring-brand-500 focus:ring-offset-slate-900 h-4 w-4"
            />
            <span>Remember me</span>
          </label>

          <Link
            to="/forgot-password"
            className="font-medium text-brand-400 hover:text-brand-300 transition-colors"
          >
            Forgot Password?
          </Link>
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isLoading}
            className="w-full font-bold shadow-glow-brand"
            icon={LogIn}
          >
            Login to Account
          </Button>
        </div>

        <p className="text-center text-xs text-slate-400 pt-2">
          Don't have an account?{' '}
          <Link
            to="/register"
            className="font-bold text-brand-400 hover:text-brand-300 transition-colors"
          >
            Create an account
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
};
