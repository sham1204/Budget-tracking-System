import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { TransactionModal } from '../modals/TransactionModal';
import { AiAssistantModal } from '../modals/AiAssistantModal';
import { useToast } from '../ui/Toast';
import api from '../../services/api';
import {
  LayoutDashboard,
  Receipt,
  PieChart,
  Target,
  BarChart3,
  Lightbulb,
  Settings,
  LogOut,
  PlusCircle,
  Menu,
  X,
  Sun,
  Moon,
  Bot,
  TrendingUp,
  User,
  Sparkles,
} from 'lucide-react';
import clsx from 'clsx';

export const MainLayout = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [isSubmittingTx, setIsSubmittingTx] = useState(false);

  const handleLogout = () => {
    logout();
    toast.info('You have been logged out securely.');
    navigate('/login');
  };

  const handleAddTransactionSubmit = async (payload) => {
    setIsSubmittingTx(true);
    try {
      const res = await api.post('/transactions', payload);
      if (res.data.success) {
        toast.success('Transaction added successfully!');
        setIsTransactionModalOpen(false);
        // If we are on transactions or dashboard page, trigger re-fetch by dispatching a custom event
        window.dispatchEvent(new CustomEvent('spendwise_data_updated'));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add transaction');
    } finally {
      setIsSubmittingTx(false);
    }
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Transactions', path: '/transactions', icon: Receipt },
    { name: 'Budgets', path: '/budgets', icon: PieChart },
    { name: 'Analytics', path: '/analytics', icon: BarChart3 },
    { name: 'Savings Goals', path: '/goals', icon: Target },
    { name: 'Smart Insights', path: '/insights', icon: Lightbulb },
  ];

  const getInitials = (name) => {
    if (!name) return 'SW';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100 flex flex-col lg:flex-row">
      {/* ================= DESKTOP SIDEBAR ================= */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 xl:w-72 bg-slate-950/90 border-r border-slate-800/80 p-5 shrink-0 min-h-screen sticky top-0 justify-between">
        <div className="space-y-6">
          {/* Brand Logo */}
          <Link to="/dashboard" className="flex items-center gap-3 px-2 py-1">
            <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center text-slate-950 shadow-glow-brand">
              <TrendingUp className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <span className="text-xl font-extrabold text-white tracking-tight">
                Spend<span className="text-brand-400">Wise</span>
              </span>
              <span className="block text-[10px] text-slate-500 font-semibold tracking-wider uppercase">
                Finance SaaS
              </span>
            </div>
          </Link>

          {/* Quick Action Button */}
          <button
            type="button"
            onClick={() => setIsTransactionModalOpen(true)}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-brand-500 hover:bg-brand-600 text-slate-950 font-bold text-sm shadow-glow-brand transition-all active:scale-[0.98]"
          >
            <PlusCircle className="w-4 h-4 stroke-[2.5]" />
            <span>Add Transaction</span>
          </button>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    clsx(
                      'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                      isActive
                        ? 'bg-brand-500/15 text-brand-400 border border-brand-500/30 font-semibold'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/60'
                    )
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}

            {/* AI Advisor Tab */}
            <button
              type="button"
              onClick={() => setIsAiModalOpen(true)}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-slate-100 hover:bg-slate-900/60 transition-all group"
            >
              <div className="flex items-center gap-3">
                <Bot className="w-4 h-4 text-purple-400 shrink-0" />
                <span>AI Advisor</span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 font-bold">
                Smart
              </span>
            </button>
          </nav>
        </div>

        {/* User Profile & Footer Actions */}
        <div className="space-y-3 pt-4 border-t border-slate-800/80">
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors',
                isActive
                  ? 'bg-slate-900 text-slate-100 font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
              )
            }
          >
            <Settings className="w-4 h-4 shrink-0" />
            <span>Settings & Profile</span>
          </NavLink>

          {/* User badge */}
          <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-sm">
                {getInitials(user?.name)}
              </div>
              <div className="min-w-0 text-left">
                <p className="text-xs font-bold text-slate-100 truncate">
                  {user?.name || 'SpendWise User'}
                </p>
                <p className="text-[11px] text-slate-400 truncate">
                  {user?.email}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Logout"
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* ================= MAIN CONTENT AREA ================= */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 flex items-center justify-between px-4 sm:px-8 py-4 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80">
          {/* Left: Mobile hamburger & Logo / Page Title */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-300 hover:bg-slate-900 border border-slate-800"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="lg:hidden flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center text-slate-950 shadow-glow-brand">
                <TrendingUp className="w-5 h-5 stroke-[2.5]" />
              </div>
              <span className="text-base font-extrabold text-white">SpendWise</span>
            </div>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-2.5 sm:gap-4">
            {/* AI Advisor Button */}
            <button
              type="button"
              onClick={() => setIsAiModalOpen(true)}
              className="hidden sm:flex items-center gap-2 py-1.5 px-3 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs font-semibold transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              <span>AI Advisor</span>
            </button>

            {/* Quick Add Button (Header) */}
            <button
              type="button"
              onClick={() => setIsTransactionModalOpen(true)}
              className="hidden sm:flex items-center gap-1.5 py-1.5 px-3.5 rounded-xl bg-brand-500/15 hover:bg-brand-500/25 text-brand-400 border border-brand-500/30 text-xs font-bold transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
              <span>New Entry</span>
            </button>

            {/* Theme Switcher */}
            <button
              type="button"
              onClick={toggleTheme}
              title="Toggle Theme"
              className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-slate-800 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-400" />}
            </button>

            {/* User Avatar link */}
            <Link
              to="/settings"
              className="flex items-center gap-2 p-1 rounded-xl hover:bg-slate-900 transition-colors"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center text-white text-xs font-bold">
                {getInitials(user?.name)}
              </div>
            </Link>
          </div>
        </header>

        {/* ================= MOBILE DRAWER ================= */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-md">
            <div className="w-4/5 max-w-xs bg-slate-900 h-full p-6 flex flex-col justify-between border-r border-slate-800 animate-slide-up">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center text-slate-950 shadow-glow-brand">
                      <TrendingUp className="w-5 h-5 stroke-[2.5]" />
                    </div>
                    <span className="text-lg font-extrabold text-white">SpendWise</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setIsTransactionModalOpen(true);
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-brand-500 text-slate-950 font-bold text-sm"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Add Transaction</span>
                </button>

                <nav className="space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={({ isActive }) =>
                          clsx(
                            'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium',
                            isActive
                              ? 'bg-brand-500/15 text-brand-400 font-semibold'
                              : 'text-slate-400 hover:text-slate-100'
                          )
                        }
                      >
                        <Icon className="w-4 h-4" />
                        <span>{item.name}</span>
                      </NavLink>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setIsAiModalOpen(true);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-purple-300"
                  >
                    <Bot className="w-4 h-4" />
                    <span>AI Advisor</span>
                  </button>
                </nav>
              </div>

              <div className="pt-4 border-t border-slate-800 space-y-2">
                <NavLink
                  to="/settings"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 text-sm text-slate-300"
                >
                  <Settings className="w-4 h-4" />
                  <span>Settings & Profile</span>
                </NavLink>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-2 text-sm text-rose-400"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Page Content Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Global Modals */}
      <TransactionModal
        isOpen={isTransactionModalOpen}
        onClose={() => setIsTransactionModalOpen(false)}
        onSubmit={handleAddTransactionSubmit}
        isLoading={isSubmittingTx}
      />

      <AiAssistantModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
      />
    </div>
  );
};
