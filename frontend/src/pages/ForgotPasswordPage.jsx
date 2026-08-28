import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/layouts/AuthLayout';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useToast } from '../components/ui/Toast';
import api from '../services/api';
import {
  Mail,
  Lock,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  ArrowRight,
  Clock,
  RotateCw,
  ShieldCheck,
  Edit3,
  Check,
  X,
  AlertTriangle,
} from 'lucide-react';

export const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const toast = useToast();

  // Multi-step state: 1: Request OTP, 2: Enter OTP, 3: Set New Password, 4: Complete Success
  const [step, setStep] = useState(1);

  const [email, setEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // 6-Digit OTP State
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const otpInputRefs = useRef([]);

  // Timers & Security
  const [otpTimeRemaining, setOtpTimeRemaining] = useState(300); // 5 minutes
  const [resendCooldown, setResendCooldown] = useState(60); // 60s cooldown
  const [remainingAttempts, setRemainingAttempts] = useState(5);
  const [otpExpired, setOtpExpired] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // 5-Minute OTP Expiry Countdown Timer
  useEffect(() => {
    let timer = null;
    if (step === 2 && otpTimeRemaining > 0) {
      timer = setInterval(() => {
        setOtpTimeRemaining((prev) => {
          if (prev <= 1) {
            setOtpExpired(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [step, otpTimeRemaining]);

  // 60-Second Resend Cooldown Timer
  useEffect(() => {
    let cooldownTimer = null;
    if (step === 2 && resendCooldown > 0) {
      cooldownTimer = setInterval(() => {
        setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
      }, 1000);
    }
    return () => clearInterval(cooldownTimer);
  }, [step, resendCooldown]);

  // Password Strength Evaluator
  const getPasswordCriteria = (pass) => {
    return {
      length: pass.length >= 8,
      uppercase: /[A-Z]/.test(pass),
      lowercase: /[a-z]/.test(pass),
      number: /[0-9]/.test(pass),
    };
  };

  const criteria = getPasswordCriteria(password);
  const passedCriteriaCount = Object.values(criteria).filter(Boolean).length;

  let strengthLabel = 'Weak';
  let strengthColor = 'bg-rose-500';
  if (passedCriteriaCount === 4) {
    strengthLabel = 'Strong';
    strengthColor = 'bg-emerald-500';
  } else if (passedCriteriaCount >= 2) {
    strengthLabel = 'Medium';
    strengthColor = 'bg-amber-500';
  }

  // STEP 1: Request 6-Digit OTP
  const handleRequestOtpSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Please enter your account email address');
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const res = await api.post('/auth/forgot-password', { email: email.trim() });
      if (res.data.success) {
        setStep(2); // Move to Step 2: OTP Verification
        setOtpDigits(['', '', '', '', '', '']);
        setOtpTimeRemaining(300);
        setResendCooldown(60);
        setOtpExpired(false);
        setRemainingAttempts(5);
        setSuccessMsg('A 6-digit password reset code has been sent to your email.');

        setTimeout(() => {
          otpInputRefs.current[0]?.focus();
        }, 100);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to request password reset code. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  // STEP 2: Handle OTP Input Changes
  const handleOtpDigitChange = (index, value) => {
    const cleanedVal = value.replace(/\D/g, '');

    if (cleanedVal.length > 1) {
      const chars = cleanedVal.slice(0, 6).split('');
      const newDigits = [...otpDigits];
      chars.forEach((c, i) => {
        newDigits[i] = c;
      });
      setOtpDigits(newDigits);
      const nextIndex = Math.min(chars.length, 5);
      otpInputRefs.current[nextIndex]?.focus();
      setError('');
      return;
    }

    const newDigits = [...otpDigits];
    newDigits[index] = cleanedVal;
    setOtpDigits(newDigits);
    setError('');

    if (cleanedVal && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').trim().replace(/\D/g, '');
    if (pasteData) {
      const chars = pasteData.slice(0, 6).split('');
      const newDigits = ['', '', '', '', '', ''];
      chars.forEach((char, idx) => {
        newDigits[idx] = char;
      });
      setOtpDigits(newDigits);
      const focusIndex = Math.min(chars.length, 5);
      otpInputRefs.current[focusIndex]?.focus();
      setError('');
    }
  };

  // STEP 2 Submit: Verify OTP
  const handleVerifyOtpSubmit = async (e) => {
    e.preventDefault();
    const fullOtp = otpDigits.join('');

    if (fullOtp.length !== 6) {
      setError('Please enter all 6 digits of your reset code.');
      return;
    }

    if (otpExpired || otpTimeRemaining === 0) {
      setError('Reset code has expired. Please request a new code.');
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const res = await api.post('/auth/verify-reset-otp', {
        email: email.trim(),
        otp: fullOtp,
      });

      if (res.data.success) {
        setResetToken(res.data.resetToken);
        setStep(3); // Move to Step 3: Set New Password
        toast.success('Code verified! Please create your new password.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'OTP verification failed.');
      if (err.response?.data?.remainingAttempts !== undefined) {
        setRemainingAttempts(err.response?.data?.remainingAttempts);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Resend OTP Handler
  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isResending) return;

    setIsResending(true);
    setError('');
    setSuccessMsg('');

    try {
      const res = await api.post('/auth/resend-reset-otp', { email: email.trim() });
      if (res.data.success) {
        setOtpDigits(['', '', '', '', '', '']);
        setOtpTimeRemaining(300);
        setResendCooldown(60);
        setOtpExpired(false);
        setRemainingAttempts(5);
        setSuccessMsg('A new 6-digit reset code has been sent to your email.');
        toast.info('New reset code sent to inbox.');
        setTimeout(() => {
          otpInputRefs.current[0]?.focus();
        }, 100);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not resend code. Please try again.');
      if (err.response?.data?.remainingSeconds) {
        setResendCooldown(err.response?.data?.remainingSeconds);
      }
    } finally {
      setIsResending(false);
    }
  };

  // STEP 3 Submit: Set New Password
  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();

    if (passedCriteriaCount < 4) {
      setError('Password must meet all 4 security criteria.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const res = await api.post('/auth/reset-password', {
        token: resetToken,
        password,
      });

      if (res.data.success) {
        setStep(4); // Move to Step 4: Success Screen
        toast.success('Password updated successfully!');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password. Token may have expired.');
    } finally {
      setIsLoading(false);
    }
  };

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <AuthLayout
      title={
        step === 4
          ? 'Password Reset!'
          : step === 3
          ? 'Create New Password'
          : step === 2
          ? 'Verify Reset Code'
          : 'Reset Password'
      }
      subtitle={
        step === 4
          ? 'Your SpendWise password has been updated'
          : step === 3
          ? 'Step 3: Enter your secure new password'
          : step === 2
          ? 'Step 2: Enter the 6-digit code sent to your email'
          : 'Step 1: Enter your registered email address'
      }
    >
      {/* 3-Step Indicator */}
      {step < 4 && (
        <div className="flex items-center justify-between gap-2 mb-6 p-2 rounded-2xl bg-slate-900/60 border border-slate-800">
          <div className="flex items-center gap-1.5 flex-1 min-w-0">
            <div
              className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                step >= 1 ? 'bg-brand-500 text-slate-950 font-extrabold' : 'bg-slate-800 text-slate-400'
              }`}
            >
              1
            </div>
            <span
              className={`text-[11px] font-semibold truncate ${
                step === 1 ? 'text-brand-400' : 'text-slate-400'
              }`}
            >
              Email
            </span>
          </div>

          <div className="h-0.5 w-4 bg-slate-800 shrink-0" />

          <div className="flex items-center gap-1.5 flex-1 justify-center min-w-0">
            <div
              className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                step >= 2 ? 'bg-brand-500 text-slate-950 font-extrabold' : 'bg-slate-800 text-slate-400'
              }`}
            >
              2
            </div>
            <span
              className={`text-[11px] font-semibold truncate ${
                step === 2 ? 'text-brand-400' : 'text-slate-400'
              }`}
            >
              Verify OTP
            </span>
          </div>

          <div className="h-0.5 w-4 bg-slate-800 shrink-0" />

          <div className="flex items-center gap-1.5 flex-1 justify-end min-w-0">
            <div
              className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                step >= 3 ? 'bg-brand-500 text-slate-950 font-extrabold' : 'bg-slate-800 text-slate-400'
              }`}
            >
              3
            </div>
            <span
              className={`text-[11px] font-semibold truncate ${
                step === 3 ? 'text-brand-400' : 'text-slate-400'
              }`}
            >
              New Password
            </span>
          </div>
        </div>
      )}

      {/* ================= STEP 1: REQUEST OTP ================= */}
      {step === 1 && (
        <form onSubmit={handleRequestOtpSubmit} className="space-y-4">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium">
              ⚠️ {error}
            </div>
          )}

          <Input
            label="Account Email Address"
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

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              className="w-full font-bold shadow-glow-brand"
              icon={KeyRound}
            >
              Send Verification Code
            </Button>
          </div>

          <div className="text-center pt-2">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Login</span>
            </Link>
          </div>
        </form>
      )}

      {/* ================= STEP 2: VERIFY OTP ================= */}
      {step === 2 && (
        <form onSubmit={handleVerifyOtpSubmit} className="space-y-5 animate-fade-in">
          <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="p-2 rounded-xl bg-brand-500/10 text-brand-400 shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] text-slate-400 block font-medium">
                  Reset code sent to
                </span>
                <span className="text-xs font-bold text-slate-100 truncate block">{email}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="py-1 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0"
            >
              <Edit3 className="w-3 h-3" />
              Edit
            </button>
          </div>

          {successMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>{successMsg}</span>
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <div>
                <span>{error}</span>
                {remainingAttempts < 5 && remainingAttempts > 0 && (
                  <p className="text-[11px] text-rose-400/80 mt-1 font-semibold">
                    Attempts left: {remainingAttempts} / 5
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-300 text-center">
              Enter 6-Digit Reset Code
            </label>

            <div className="flex items-center justify-center gap-2 sm:gap-3 py-1">
              {otpDigits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => (otpInputRefs.current[idx] = el)}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  onPaste={handleOtpPaste}
                  disabled={isLoading || otpExpired}
                  className={`w-11 h-13 sm:w-12 sm:h-14 text-center text-xl sm:text-2xl font-black font-mono rounded-xl border bg-slate-950/80 text-white transition-all outline-none focus:ring-2 ${
                    digit
                      ? 'border-brand-500 ring-1 ring-brand-500/50 bg-slate-900/90'
                      : 'border-slate-800 focus:border-brand-500 focus:ring-brand-500/40'
                  } ${
                    otpExpired
                      ? 'opacity-50 border-rose-800 bg-rose-950/20 text-rose-300 cursor-not-allowed'
                      : ''
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5">
              <Clock
                className={`w-3.5 h-3.5 ${
                  otpTimeRemaining <= 30
                    ? 'text-rose-400 animate-pulse'
                    : otpTimeRemaining <= 120
                    ? 'text-amber-400'
                    : 'text-brand-400'
                }`}
              />
              <span className="text-slate-400">Expires in:</span>
              <span
                className={`font-mono font-bold ${
                  otpTimeRemaining <= 30
                    ? 'text-rose-400'
                    : otpTimeRemaining <= 120
                    ? 'text-amber-400'
                    : 'text-emerald-400'
                }`}
              >
                {formatTimer(otpTimeRemaining)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleResendOtp}
              disabled={resendCooldown > 0 || isResending}
              className={`font-semibold flex items-center gap-1.5 transition-colors ${
                resendCooldown > 0 || isResending
                  ? 'text-slate-500 cursor-not-allowed'
                  : 'text-brand-400 hover:text-brand-300 active:scale-95'
              }`}
            >
              <RotateCw className={`w-3 h-3 ${isResending ? 'animate-spin' : ''}`} />
              {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Code'}
            </button>
          </div>

          <div className="space-y-3 pt-1">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              disabled={otpDigits.some((d) => !d) || otpExpired}
              className="w-full font-bold shadow-glow-brand"
              icon={ShieldCheck}
            >
              Verify Code
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setStep(1)}
              className="w-full text-slate-400 hover:text-slate-200"
              icon={ArrowLeft}
            >
              Back to Email
            </Button>
          </div>
        </form>
      )}

      {/* ================= STEP 3: SET NEW PASSWORD ================= */}
      {step === 3 && (
        <form onSubmit={handleResetPasswordSubmit} className="space-y-4 animate-fade-in">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium">
              ⚠️ {error}
            </div>
          )}

          <Input
            label="New Password"
            type="password"
            placeholder="Create new password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError('');
            }}
            icon={Lock}
            required
          />

          {/* Password Strength Indicator */}
          {password && (
            <div className="space-y-2 p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400">
                <span>Password Strength:</span>
                <span
                  className={
                    strengthLabel === 'Strong'
                      ? 'text-emerald-400'
                      : strengthLabel === 'Medium'
                      ? 'text-amber-400'
                      : 'text-rose-400'
                  }
                >
                  {strengthLabel}
                </span>
              </div>
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${strengthColor}`}
                  style={{ width: `${(passedCriteriaCount / 4) * 100}%` }}
                />
              </div>
              <div className="grid grid-cols-2 gap-1.5 pt-1 text-[11px]">
                <span
                  className={`flex items-center gap-1 ${
                    criteria.length ? 'text-emerald-400' : 'text-slate-500'
                  }`}
                >
                  {criteria.length ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                  At least 8 characters
                </span>
                <span
                  className={`flex items-center gap-1 ${
                    criteria.uppercase ? 'text-emerald-400' : 'text-slate-500'
                  }`}
                >
                  {criteria.uppercase ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                  Uppercase (A-Z)
                </span>
                <span
                  className={`flex items-center gap-1 ${
                    criteria.lowercase ? 'text-emerald-400' : 'text-slate-500'
                  }`}
                >
                  {criteria.lowercase ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                  Lowercase (a-z)
                </span>
                <span
                  className={`flex items-center gap-1 ${
                    criteria.number ? 'text-emerald-400' : 'text-slate-500'
                  }`}
                >
                  {criteria.number ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                  Number (0-9)
                </span>
              </div>
            </div>
          )}

          <Input
            label="Confirm New Password"
            type="password"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              setError('');
            }}
            icon={Lock}
            required
          />

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              className="w-full font-bold shadow-glow-brand"
              icon={CheckCircle2}
            >
              Reset Password & Activate
            </Button>
          </div>
        </form>
      )}

      {/* ================= STEP 4: SUCCESS ================= */}
      {step === 4 && (
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-brand-500/30 text-center space-y-5 animate-fade-in">
          <div className="w-16 h-16 rounded-3xl bg-brand-500/20 text-brand-400 border border-brand-500/30 mx-auto flex items-center justify-center shadow-glow-brand">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-extrabold text-white">🎉 Password Reset Complete!</h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Your password for <strong>{email}</strong> has been updated successfully. You can now log in with your new credentials.
            </p>
          </div>

          <Button
            variant="primary"
            size="lg"
            onClick={() => navigate('/login')}
            className="w-full font-bold shadow-glow-brand"
            icon={ArrowRight}
            iconPosition="right"
          >
            Go to Login
          </Button>
        </div>
      )}
    </AuthLayout>
  );
};
