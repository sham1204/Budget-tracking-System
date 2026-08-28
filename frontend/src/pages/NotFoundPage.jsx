import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { TrendingUp, Home, ArrowLeft } from 'lucide-react';

export const NotFoundPage = () => {
  return (
    <div className="min-h-screen bg-[#0B0F17] flex flex-col items-center justify-center p-6 text-center text-slate-100">
      <div className="w-16 h-16 rounded-3xl bg-brand-500/10 text-brand-400 border border-brand-500/20 flex items-center justify-center mb-6 shadow-glow-brand">
        <TrendingUp className="w-8 h-8 stroke-[2.5]" />
      </div>
      <h1 className="text-6xl font-black text-white font-mono tracking-tight">404</h1>
      <h2 className="text-2xl font-bold text-slate-200 mt-2">Page Not Found</h2>
      <p className="text-sm text-slate-400 max-w-md mt-2 mb-8 leading-relaxed">
        The financial portal or page you are looking for does not exist or has been moved.
      </p>
      <div className="flex items-center gap-3">
        <Link to="/dashboard">
          <Button variant="primary" size="lg" icon={Home}>
            Go to Dashboard
          </Button>
        </Link>
        <Link to="/">
          <Button variant="secondary" size="lg" icon={ArrowLeft}>
            Home
          </Button>
        </Link>
      </div>
    </div>
  );
};
