import React from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  ShieldCheck,
  Zap,
  PieChart,
  Sparkles,
} from 'lucide-react';

export const AuthLayout = ({ children, title, subtitle }) => {
  return (
    <div className="min-h-screen bg-[#0B0F17] flex">
      {/* Left Column: Branding & Value Props (Desktop) */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-12 bg-gradient-to-br from-slate-950 via-slate-900 to-[#0c1815] border-r border-slate-800/80 overflow-hidden">
        {/* Background glow circle */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Logo */}
        <Link to="/" className="relative z-10 flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center text-slate-950 shadow-glow-brand">
            <TrendingUp className="w-6 h-6 stroke-[2.5]" />
          </div>
          <span className="text-xl font-extrabold text-white tracking-tight">
            Spend<span className="text-brand-400">Wise</span>
          </span>
        </Link>

        {/* Hero Pitch */}
        <div className="relative z-10 space-y-6 max-w-lg my-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Next-Gen Personal Finance SaaS
          </div>
          <h1 className="text-4xl font-extrabold text-white leading-tight">
            Master your cash flow with intelligence.
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            Gain full clarity on your expenses, set automatic budget alerts,
            reach savings milestones faster, and get algorithmic insights from
            your financial records.
          </p>

          {/* Value props bullets */}
          <div className="space-y-3 pt-2">
            {[
              { icon: ShieldCheck, text: 'Strict multi-user account & data isolation' },
              { icon: Zap, text: 'Real-time category spending & 80%/100% threshold alerts' },
              { icon: PieChart, text: 'Automated savings math and dynamic trend analytics' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 text-xs text-slate-300">
                <div className="p-1.5 rounded-lg bg-slate-800/80 text-brand-400 border border-slate-700">
                  <item.icon className="w-4 h-4" />
                </div>
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Quote */}
        <div className="relative z-10 pt-8 border-t border-slate-800/60 text-xs text-slate-500">
          <p>© 2026 SpendWise Inc. All rights reserved. Secure 256-bit encrypted data.</p>
        </div>
      </div>

      {/* Right Column: Form Container */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 overflow-y-auto">
        <div className="w-full max-w-md space-y-6">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-2 mb-6">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-brand-500 flex items-center justify-center text-slate-950 shadow-glow-brand">
                <TrendingUp className="w-5 h-5 stroke-[2.5]" />
              </div>
              <span className="text-lg font-extrabold text-white tracking-tight">
                Spend<span className="text-brand-400">Wise</span>
              </span>
            </Link>
          </div>

          <div className="text-center sm:text-left">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {title}
            </h2>
            {subtitle && (
              <p className="text-slate-400 text-xs sm:text-sm mt-1">
                {subtitle}
              </p>
            )}
          </div>

          {children}
        </div>
      </div>
    </div>
  );
};
