import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AuthLayout } from '../components/layouts/AuthLayout';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Button } from '../components/ui/Button';
import { useToast } from '../components/ui/Toast';
import { CURRENCY_OPTIONS } from '../utils/formatters';
import {
  User,
  Mail,
  Lock,
  DollarSign,
  Briefcase,
  MapPin,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Check,
  X,
  Clock,
  RotateCw,
  ShieldCheck,
  Edit3,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';

export const RegisterPage = () => {
  const { register, verifyOtp, resendOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  // Multi-step registration state: 1: Details, 2: Credentials, 3: Email OTP, 4: Success
  const [step, setStep] = useState(1);

  // Form State
  const [formData, setFormData] = useState({
    // Step 1: Basic Information
    name: '',
    age: '',
    gender: '',
    occupation: '',
    city: '',
    monthlyIncome: '',
    currency: 'INR',
    // Step 2: Account Credentials
    email: '',
    password: '',
    confirmPassword: '',
  });

  // Step 3: 6-Digit OTP State
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const otpInputRefs = useRef([]);

  // Timers & Security Limits
  const [otpTimeRemaining, setOtpTimeRemaining] = useState(300); // 5 minutes in seconds
  const [resendCooldown, setResendCooldown] = useState(60); // 60 seconds cooldown
  const [remainingAttempts, setRemainingAttempts] = useState(5);
  const [otpExpired, setOtpExpired] = useState(false);
  const [unverifiedNotice, setUnverifiedNotice] = useState('');

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [serverSuccess, setServerSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [registeredUserName, setRegisteredUserName] = useState('');

  // Check URL query params for direct verify link (e.g. redirected from Login)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const emailParam = params.get('email') || params.get('verify');
    const stepParam = params.get('step');

    if (emailParam) {
      setFormData((prev) => ({ ...prev, email: emailParam }));
      if (stepParam === 'otp' || params.get('verify')) {
        setStep(3);
        setOtpTimeRemaining(300);
        setResendCooldown(60);
      }
    }
  }, [location.search]);

  // 5-Minute OTP Expiry Countdown Timer
  useEffect(() => {
    let timer = null;
    if (step === 3 && otpTimeRemaining > 0) {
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
    if (step === 3 && resendCooldown > 0) {
      cooldownTimer = setInterval(() => {
        setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
      }, 1000);
    }
    return () => clearInterval(cooldownTimer);
  }, [step, resendCooldown]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    setServerError('');
  };

  // Password Strength Evaluator
  const getPasswordCriteria = (pass) => {
    return {
      length: pass.length >= 8,
      uppercase: /[A-Z]/.test(pass),
      lowercase: /[a-z]/.test(pass),
      number: /[0-9]/.test(pass),
    };
  };

  const criteria = getPasswordCriteria(formData.password);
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

  // Validate Step 1
  const handleStep1Submit = (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Full Name is required';
    }
    if (formData.age && (Number(formData.age) <= 0 || isNaN(formData.age))) {
      newErrors.age = 'Please enter a valid positive age';
    }
    if (
      formData.monthlyIncome &&
      (Number(formData.monthlyIncome) < 0 || isNaN(formData.monthlyIncome))
    ) {
      newErrors.monthlyIncome = 'Monthly income cannot be negative';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setStep(2);
  };

  // Validate Step 2 & Submit Initial Registration (Generates OTP)
  const handleStep2Submit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email format (e.g. name@example.com)';
    }

    if (passedCriteriaCount < 4) {
      newErrors.password = 'Password must meet all 4 security criteria below';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);
    setServerError('');
    setServerSuccess('');
    setUnverifiedNotice('');

    const payload = {
      name: formData.name,
      age: formData.age ? Number(formData.age) : undefined,
      gender: formData.gender,
      occupation: formData.occupation,
      city: formData.city,
      monthlyIncome: formData.monthlyIncome ? Number(formData.monthlyIncome) : 0,
      currency: formData.currency,
      email: formData.email,
      password: formData.password,
    };

    const res = await register(payload);
    setIsLoading(false);

    if (res.success) {
      setRegisteredUserName(formData.name || res.name || 'User');
      setStep(3); // Move to Step 3: OTP Verification
      setOtpDigits(['', '', '', '', '', '']);
      setOtpTimeRemaining(300); // 5 minutes fresh expiry
      setResendCooldown(60); // 60s cooldown
      setOtpExpired(false);
      setRemainingAttempts(5);

      if (res.isUnverified) {
        setUnverifiedNotice(
          'An unverified account with this email already exists. We have sent a fresh 6-digit OTP to your inbox.'
        );
      } else {
        setServerSuccess('A 6-digit verification code has been sent to your email.');
      }

      // Auto-focus first OTP input on transition
      setTimeout(() => {
        otpInputRefs.current[0]?.focus();
      }, 100);
    } else {
      setServerError(res.message);
    }
  };

  // Handle OTP Input Changes (Single digit & auto navigation)
  const handleOtpDigitChange = (index, value) => {
    // Only accept numeric digits
    const cleanedVal = value.replace(/\D/g, '');

    // If pasted multi-digit string (e.g. full 6-digit code)
    if (cleanedVal.length > 1) {
      const chars = cleanedVal.slice(0, 6).split('');
      const newDigits = [...otpDigits];
      chars.forEach((c, i) => {
        newDigits[i] = c;
      });
      setOtpDigits(newDigits);
      const nextIndex = Math.min(chars.length, 5);
      otpInputRefs.current[nextIndex]?.focus();
      setServerError('');
      return;
    }

    const newDigits = [...otpDigits];
    newDigits[index] = cleanedVal;
    setOtpDigits(newDigits);
    setServerError('');

    // Auto-advance to next input if digit entered
    if (cleanedVal && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  // Handle Backspace / Key Navigation for OTP Inputs
  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  // Handle OTP Paste on any input box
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
      setServerError('');
    }
  };

  // Step 3 Submit: Verify 6-digit OTP
  const handleVerifyOtpSubmit = async (e) => {
    e.preventDefault();
    const fullOtp = otpDigits.join('');

    if (fullOtp.length !== 6) {
      setServerError('Please enter all 6 digits of your verification code.');
      return;
    }

    if (otpExpired || otpTimeRemaining === 0) {
      setServerError('This OTP has expired. Please request a new verification code below.');
      return;
    }

    setIsLoading(true);
    setServerError('');
    setServerSuccess('');

    const res = await verifyOtp(formData.email.trim(), fullOtp);
    setIsLoading(false);

    if (res.success) {
      toast.success('🎉 Email verified successfully! Account is now active.');
      setStep(4); // Move to Step 4: Celebration & Activated Screen
    } else {
      setServerError(res.message);
      if (res.remainingAttempts !== undefined) {
        setRemainingAttempts(res.remainingAttempts);
      }
    }
  };

  // Resend OTP Handler
  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isResending) return;

    setIsResending(true);
    setServerError('');
    setServerSuccess('');
    setUnverifiedNotice('');

    const res = await resendOtp(formData.email.trim());
    setIsResending(false);

    if (res.success) {
      setOtpDigits(['', '', '', '', '', '']);
      setOtpTimeRemaining(300); // Reset 5-minute timer
      setResendCooldown(60); // Reset 60s cooldown
      setOtpExpired(false);
      setRemainingAttempts(5);
      setServerSuccess('A new 6-digit verification code has been sent to your email.');
      toast.info('New OTP code dispatched to your inbox.');
      setTimeout(() => {
        otpInputRefs.current[0]?.focus();
      }, 100);
    } else {
      setServerError(res.message);
      if (res.remainingSeconds) {
        setResendCooldown(res.remainingSeconds);
      }
    }
  };

  // Format seconds to MM:SS
  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <AuthLayout
      title={
        step === 4
          ? 'Account Activated!'
          : step === 3
          ? 'Verify Your Email'
          : step === 2
          ? 'Create Your Login'
          : 'Create Your Account'
      }
      subtitle={
        step === 4
          ? 'Your SpendWise account is ready to use'
          : step === 3
          ? 'Step 3: Enter the 6-digit code sent to your email'
          : step === 2
          ? 'Step 2: Enter your email and secure password'
          : 'Step 1: Enter your personal and financial details'
      }
    >
      {/* 3-Step Progress Indicator */}
      {step < 4 && (
        <div className="flex items-center justify-between gap-2 mb-6 p-2 rounded-2xl bg-slate-900/60 border border-slate-800">
          {/* Step 1 */}
          <div className="flex items-center gap-1.5 flex-1 min-w-0">
            <div
              className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                step >= 1
                  ? 'bg-brand-500 text-slate-950 font-extrabold'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              1
            </div>
            <span
              className={`text-[11px] font-semibold truncate ${
                step === 1 ? 'text-brand-400' : 'text-slate-400'
              }`}
            >
              Details
            </span>
          </div>

          <div className="h-0.5 w-4 bg-slate-800 shrink-0" />

          {/* Step 2 */}
          <div className="flex items-center gap-1.5 flex-1 justify-center min-w-0">
            <div
              className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                step >= 2
                  ? 'bg-brand-500 text-slate-950 font-extrabold'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              2
            </div>
            <span
              className={`text-[11px] font-semibold truncate ${
                step === 2 ? 'text-brand-400' : 'text-slate-400'
              }`}
            >
              Credentials
            </span>
          </div>

          <div className="h-0.5 w-4 bg-slate-800 shrink-0" />

          {/* Step 3 */}
          <div className="flex items-center gap-1.5 flex-1 justify-end min-w-0">
            <div
              className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                step >= 3
                  ? 'bg-brand-500 text-slate-950 font-extrabold'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              3
            </div>
            <span
              className={`text-[11px] font-semibold truncate ${
                step === 3 ? 'text-brand-400' : 'text-slate-400'
              }`}
            >
              Verify OTP
            </span>
          </div>
        </div>
      )}

      {/* ================= STEP 1: BASIC INFORMATION ================= */}
      {step === 1 && (
        <form onSubmit={handleStep1Submit} className="space-y-4">
          <Input
            label="Full Name"
            name="name"
            placeholder="e.g. Sham S"
            value={formData.name}
            onChange={handleChange}
            error={errors.name}
            icon={User}
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Age"
              name="age"
              type="number"
              placeholder="e.g. 24"
              value={formData.age}
              onChange={handleChange}
              error={errors.age}
            />

            <Select
              label="Gender (Optional)"
              name="gender"
              value={formData.gender}
              onChange={handleChange}
            >
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Non-Binary">Non-Binary</option>
              <option value="Prefer not to say">Prefer not to say</option>
              <option value="Other">Other</option>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Occupation"
              name="occupation"
              placeholder="e.g. Software Engineer"
              value={formData.occupation}
              onChange={handleChange}
              icon={Briefcase}
            />

            <Input
              label="City"
              name="city"
              placeholder="e.g. Salem"
              value={formData.city}
              onChange={handleChange}
              icon={MapPin}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Monthly Income"
              name="monthlyIncome"
              type="number"
              placeholder="e.g. 65000"
              value={formData.monthlyIncome}
              onChange={handleChange}
              error={errors.monthlyIncome}
              icon={DollarSign}
            />

            <Select
              label="Currency"
              name="currency"
              value={formData.currency}
              onChange={handleChange}
            >
              {CURRENCY_OPTIONS.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </Select>
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full font-bold"
              icon={ArrowRight}
              iconPosition="right"
            >
              Continue to Step 2
            </Button>
          </div>

          <p className="text-center text-xs text-slate-400 pt-2">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-bold text-brand-400 hover:text-brand-300 transition-colors"
            >
              Log in
            </Link>
          </p>
        </form>
      )}

      {/* ================= STEP 2: CREDENTIALS ================= */}
      {step === 2 && (
        <form onSubmit={handleStep2Submit} className="space-y-4">
          {serverError && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium">
              ⚠️ {serverError}
            </div>
          )}

          <Input
            label="Email Address"
            name="email"
            type="email"
            placeholder="e.g. sham@example.com"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
            icon={Mail}
            required
          />

          <Input
            label="Password"
            name="password"
            type="password"
            placeholder="Create a strong password"
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
            icon={Lock}
            required
          />

          {/* Password Strength Meter */}
          {formData.password && (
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
                  style={{
                    width: `${(passedCriteriaCount / 4) * 100}%`,
                  }}
                />
              </div>

              {/* 4 Criteria Checklist */}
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
                  Uppercase letter (A-Z)
                </span>
                <span
                  className={`flex items-center gap-1 ${
                    criteria.lowercase ? 'text-emerald-400' : 'text-slate-500'
                  }`}
                >
                  {criteria.lowercase ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                  Lowercase letter (a-z)
                </span>
                <span
                  className={`flex items-center gap-1 ${
                    criteria.number ? 'text-emerald-400' : 'text-slate-500'
                  }`}
                >
                  {criteria.number ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                  At least one number (0-9)
                </span>
              </div>
            </div>
          )}

          <Input
            label="Confirm Password"
            name="confirmPassword"
            type="password"
            placeholder="Confirm your password"
            value={formData.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
            icon={Lock}
            required
          />

          <div className="flex items-center gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              size="lg"
              onClick={() => setStep(1)}
              icon={ArrowLeft}
            >
              Back
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              className="flex-1 font-bold"
              icon={ArrowRight}
              iconPosition="right"
            >
              Continue to Verification
            </Button>
          </div>
        </form>
      )}

      {/* ================= STEP 3: EMAIL OTP VERIFICATION ================= */}
      {step === 3 && (
        <form onSubmit={handleVerifyOtpSubmit} className="space-y-5 animate-fade-in">
          {/* Target Email Info & Edit Option */}
          <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="p-2 rounded-xl bg-brand-500/10 text-brand-400 shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] text-slate-400 block font-medium">
                  Verification code sent to
                </span>
                <span className="text-xs font-bold text-slate-100 truncate block">
                  {formData.email}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="py-1 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0"
              title="Edit Email Address"
            >
              <Edit3 className="w-3 h-3" />
              Edit
            </button>
          </div>

          {/* Unverified Existing Account Notice Banner */}
          {unverifiedNotice && (
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-medium flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
              <span>{unverifiedNotice}</span>
            </div>
          )}

          {/* Success Banner */}
          {serverSuccess && (
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>{serverSuccess}</span>
            </div>
          )}

          {/* Error Banner */}
          {serverError && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <div>
                <span>{serverError}</span>
                {remainingAttempts < 5 && remainingAttempts > 0 && (
                  <p className="text-[11px] text-rose-400/80 mt-1 font-semibold">
                    Attempts left: {remainingAttempts} / 5
                  </p>
                )}
              </div>
            </div>
          )}

          {/* 6-Digit OTP Box Grid */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-300 text-center">
              Enter 6-Digit Verification Code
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
                      ? 'border-brand-500 ring-1 ring-brand-500/50 bg-slate-900/90 shadow-glow-brand/20'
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

          {/* 5-Minute Timer & Resend Option Card */}
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between text-xs">
            {/* Expiry Timer */}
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
                    ? 'text-rose-400 font-extrabold'
                    : otpTimeRemaining <= 120
                    ? 'text-amber-400'
                    : 'text-emerald-400'
                }`}
              >
                {formatTimer(otpTimeRemaining)}
              </span>
            </div>

            {/* Cooldown Resend Button */}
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
              <RotateCw
                className={`w-3 h-3 ${isResending ? 'animate-spin text-brand-400' : ''}`}
              />
              {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Code'}
            </button>
          </div>

          {/* Action Buttons */}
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
              Verify & Activate Account
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setStep(2)}
              className="w-full text-slate-400 hover:text-slate-200"
              icon={ArrowLeft}
            >
              Back to Credentials
            </Button>
          </div>
        </form>
      )}

      {/* ================= STEP 4: REGISTRATION & VERIFICATION CONFIRMATION ================= */}
      {step === 4 && (
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-brand-500/30 text-center space-y-5 animate-fade-in">
          <div className="w-16 h-16 rounded-3xl bg-brand-500/20 text-brand-400 border border-brand-500/30 mx-auto flex items-center justify-center shadow-glow-brand">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-extrabold text-white">
              🎉 Account Verified & Created!
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Welcome to SpendWise, <strong className="text-brand-400">{registeredUserName}</strong>.
              Your email address (<strong>{formData.email}</strong>) has been successfully verified.
              You can now log in and take control of your financial goals.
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
