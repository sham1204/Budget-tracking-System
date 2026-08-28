import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import {
  TrendingUp,
  ShieldCheck,
  Zap,
  PieChart,
  Target,
  Lightbulb,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Lock,
  BarChart3,
  DollarSign,
  Users,
} from 'lucide-react';

export const LandingPage = () => {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();

  const handleDemoLogin = async () => {
    const res = await login('demo@spendwise.com', 'Demo@12345');
    if (res.success) {
      navigate('/dashboard');
    }
  };

  const features = [
    {
      icon: TrendingUp,
      title: 'Smart Expense Tracking',
      description:
        'Log multi-category income and expenses with detailed payment modes, notes, and instant balance calculations.',
    },
    {
      icon: PieChart,
      title: 'Budget Management',
      description:
        'Establish category monthly limits with automated 80% warning and 100% threshold breach alerts.',
    },
    {
      icon: BarChart3,
      title: 'Financial Analytics',
      description:
        'Visualize multi-month cashflows, income vs expense breakdowns, and month-over-month percentage trends.',
    },
    {
      icon: Target,
      title: 'Savings Goals',
      description:
        'Track target milestones with automated monthly required savings math based on target dates.',
    },
    {
      icon: Lightbulb,
      title: 'Smart Insights Engine',
      description:
        'Get algorithmic spending surge alerts, anomaly detections, and savings health tips based on live records.',
    },
    {
      icon: ShieldCheck,
      title: 'Secure Personal Accounts',
      description:
        'Bank-grade password encryption and strict JWT user data isolation. One user never sees another user’s data.',
    },
  ];

  const steps = [
    {
      step: '01',
      title: 'Register Account',
      desc: 'Sign up with your personal profile, monthly income, and currency preference.',
    },
    {
      step: '02',
      title: 'Track Cash Flow',
      desc: 'Add daily expenses and income transactions across custom categories and payment modes.',
    },
    {
      step: '03',
      title: 'Analyze Habits',
      desc: 'Gain clarity through interactive charts, category distribution, and monthly comparisons.',
    },
    {
      step: '04',
      title: 'Improve & Save',
      desc: 'Follow smart algorithmic insights and reach your savings milestones on schedule.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100 selection:bg-brand-500 selection:text-white">
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center text-slate-950 shadow-glow-brand">
              <TrendingUp className="w-6 h-6 stroke-[2.5]" />
            </div>
            <span className="text-2xl font-extrabold text-white tracking-tight">
              Spend<span className="text-brand-400">Wise</span>
            </span>
          </Link>

          <div className="flex items-center gap-3 sm:gap-4">
            {isAuthenticated ? (
              <Button
                variant="primary"
                onClick={() => navigate('/dashboard')}
                icon={ArrowRight}
                iconPosition="right"
              >
                Go to Dashboard
              </Button>
            ) : (
              <>
                <Button
                  variant="ghost"
                  onClick={() => navigate('/login')}
                  className="hidden sm:inline-flex"
                >
                  Login
                </Button>
                <Button
                  variant="secondary"
                  onClick={handleDemoLogin}
                  className="hidden md:inline-flex text-xs"
                >
                  Explore Demo
                </Button>
                <Button
                  variant="primary"
                  onClick={() => navigate('/register')}
                >
                  Get Started
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-16 pb-24 lg:pt-24 lg:pb-32 overflow-hidden bg-radial-glow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-500/10 border border-brand-500/30 text-brand-400 text-xs sm:text-sm font-semibold mb-8 animate-fade-in shadow-inner">
            <Sparkles className="w-4 h-4" />
            <span>Smart Personal Finance & Budget Planner</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight max-w-4xl mx-auto leading-[1.15]">
            Take Control of <span className="text-gradient">Your Money</span>
          </h1>

          <p className="mt-6 text-base sm:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Track expenses, manage budgets, achieve savings goals, and understand
            your financial habits in one simple, intelligent platform.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate('/register')}
              className="w-full sm:w-auto shadow-glow-brand font-bold"
              icon={ArrowRight}
              iconPosition="right"
            >
              Get Started Free
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={handleDemoLogin}
              className="w-full sm:w-auto"
            >
              ⚡ Instant Demo Mode
            </Button>
          </div>

          {/* Trust badges */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-brand-400" />
              <span>100% Free & Open Source</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-brand-400" />
              <span>Zero-Knowledge Data Isolation</span>
            </div>
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-brand-400" />
              <span>JWT & bcrypt Security</span>
            </div>
          </div>

          {/* Interactive UI Mockup Showcase */}
          <div className="mt-16 relative max-w-5xl mx-auto rounded-3xl p-3 sm:p-4 bg-gradient-to-b from-slate-700/40 to-slate-900/80 border border-slate-700/80 shadow-2xl backdrop-blur-xl">
            <div className="rounded-2xl bg-slate-950/90 border border-slate-800 p-6 sm:p-8 text-left space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Good morning, Sham 👋
                  </h3>
                  <p className="text-xs text-slate-400">
                    Here's your real-time financial overview.
                  </p>
                </div>
                <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-semibold">
                  Live SaaS Preview
                </span>
              </div>

              {/* 4 Cards Mockup */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Balance', val: '₹48,200', change: '+12.4%', color: 'text-brand-400' },
                  { label: 'Monthly Income', val: '₹65,000', change: 'Salary + Freelance', color: 'text-emerald-400' },
                  { label: 'Monthly Expenses', val: '₹28,500', change: '7 Categories', color: 'text-rose-400' },
                  { label: 'Monthly Savings', val: '₹36,500', change: '56% Savings Rate', color: 'text-indigo-400' },
                ].map((c, i) => (
                  <div key={i} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800/80">
                    <span className="text-[11px] text-slate-400 block font-medium">{c.label}</span>
                    <span className={`text-lg sm:text-xl font-extrabold block mt-1 ${c.color}`}>{c.val}</span>
                    <span className="text-[10px] text-slate-500 mt-0.5 block">{c.change}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-slate-950/50 border-t border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-bold text-brand-400 uppercase tracking-widest">
              Engineered For Precision
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
              Everything you need to master your wealth
            </h2>
            <p className="text-sm text-slate-400">
              SpendWise is built with fintech best practices, robust analytics,
              and proactive alerts.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feat, i) => {
              const Icon = feat.icon;
              return (
                <div
                  key={i}
                  className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800/80 hover:border-slate-700/80 transition-all hover:shadow-xl hover:shadow-black/30 group"
                >
                  <div className="w-12 h-12 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-400 flex items-center justify-center mb-5 group-hover:bg-brand-500 group-hover:text-slate-950 transition-all">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-100 mb-2">
                    {feat.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    {feat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-bold text-brand-400 uppercase tracking-widest">
              Simple 4-Step Workflow
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
              How SpendWise Works
            </h2>
            <p className="text-sm text-slate-400">
              From registration to daily insights in under a minute.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <div
                key={i}
                className="relative p-6 rounded-2xl bg-slate-900/50 border border-slate-800/80 space-y-3 text-left"
              >
                <span className="text-3xl font-black text-slate-700 block font-mono">
                  {s.step}
                </span>
                <h4 className="text-base font-bold text-slate-100">{s.title}</h4>
                <p className="text-xs text-slate-400 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-b from-transparent to-slate-950">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Start managing your money <span className="text-gradient">smarter today</span>.
          </h2>
          <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto">
            Join SpendWise today and experience effortless budgeting, savings
            planning, and smart financial intelligence.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate('/register')}
              className="w-full sm:w-auto font-bold"
            >
              Create Free Account
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => navigate('/login')}
              className="w-full sm:w-auto"
            >
              Sign In to SpendWise
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-10 bg-slate-950 text-slate-500 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-brand-400" />
            <span className="font-bold text-slate-300">SpendWise</span>
            <span>— Smart Expense & Budget Planner</span>
          </div>
          <p>© 2026 SpendWise. Production-quality full-stack personal finance application.</p>
        </div>
      </footer>
    </div>
  );
};
