import React from 'react';
import { formatCurrency } from '../../utils/formatters';
import { AlertTriangle, AlertCircle } from 'lucide-react';
import clsx from 'clsx';

export const BudgetProgressBar = ({
  category,
  spent = 0,
  amount = 0,
  currency = 'INR',
  showWarning = true,
}) => {
  const usagePercentage = amount > 0 ? Math.round((spent / amount) * 100) : 0;
  const remaining = Math.max(0, amount - spent);

  const isExceeded = usagePercentage >= 100;
  const isApproaching = usagePercentage >= 80 && usagePercentage < 100;

  // Bar colors
  let barColor = 'bg-brand-500';
  let badgeColor = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';

  if (isExceeded) {
    barColor = 'bg-rose-500';
    badgeColor = 'bg-rose-500/10 text-rose-400 border-rose-500/20';
  } else if (isApproaching) {
    barColor = 'bg-amber-500';
    badgeColor = 'bg-amber-500/10 text-amber-400 border-amber-500/20';
  }

  return (
    <div className="w-full space-y-2.5">
      {/* Header Info */}
      <div className="flex items-center justify-between text-xs sm:text-sm">
        <span className="font-semibold text-slate-200">{category}</span>
        <div className="flex items-center gap-2">
          <span className="text-slate-400">
            {formatCurrency(spent, currency)} / {formatCurrency(amount, currency)}
          </span>
          <span
            className={clsx(
              'px-2 py-0.5 rounded-full text-xs font-bold border',
              badgeColor
            )}
          >
            {usagePercentage}%
          </span>
        </div>
      </div>

      {/* Progress Track */}
      <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700/50">
        <div
          className={clsx(
            'h-full rounded-full transition-all duration-500',
            barColor
          )}
          style={{ width: `${Math.min(100, usagePercentage)}%` }}
        />
      </div>

      {/* Remaining & Warning banner */}
      <div className="flex items-center justify-between text-[11px] text-slate-400">
        <span>
          {isExceeded
            ? `Exceeded by ${formatCurrency(spent - amount, currency)}`
            : `Remaining: ${formatCurrency(remaining, currency)}`}
        </span>
      </div>

      {showWarning && (
        <>
          {isExceeded && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>🚨 Your {category} budget has been exceeded.</span>
            </div>
          )}
          {isApproaching && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-medium">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
              <span>⚠️ You are approaching your {category} budget ({usagePercentage}% used).</span>
            </div>
          )}
        </>
      )}
    </div>
  );
};
