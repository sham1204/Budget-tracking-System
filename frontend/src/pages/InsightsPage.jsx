import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { CardSkeleton } from '../components/ui/Skeleton';
import api from '../services/api';
import {
  Lightbulb,
  Sparkles,
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  AlertCircle,
  ShieldAlert,
  Award,
  Target,
  PieChart,
  CheckCircle,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';

export const InsightsPage = () => {
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchInsights = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/insights');
      if (res.data.success) {
        setInsights(res.data.insights);
      }
    } catch (err) {
      console.error('Failed to load insights:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInsights();
  }, [fetchInsights]);

  const getIcon = (iconName) => {
    switch (iconName) {
      case 'TrendingDown':
        return TrendingDown;
      case 'TrendingUp':
        return TrendingUp;
      case 'AlertTriangle':
        return AlertTriangle;
      case 'AlertCircle':
        return AlertCircle;
      case 'ShieldAlert':
        return ShieldAlert;
      case 'Target':
        return Target;
      case 'Award':
        return Award;
      case 'PieChart':
        return PieChart;
      case 'Lightbulb':
        return Lightbulb;
      default:
        return Sparkles;
    }
  };

  const getCardStyle = (type) => {
    switch (type) {
      case 'danger':
        return 'border-rose-500/30 bg-gradient-to-br from-slate-900 to-rose-950/20';
      case 'warning':
        return 'border-amber-500/30 bg-gradient-to-br from-slate-900 to-amber-950/20';
      case 'success':
        return 'border-emerald-500/30 bg-gradient-to-br from-slate-900 to-emerald-950/20';
      case 'info':
        return 'border-sky-500/30 bg-gradient-to-br from-slate-900 to-sky-950/20';
      default:
        return 'border-slate-800 bg-slate-900/80';
    }
  };

  const getIconContainerStyle = (type) => {
    switch (type) {
      case 'danger':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      case 'warning':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'success':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'info':
        return 'bg-sky-500/10 text-sky-400 border-sky-500/30';
      default:
        return 'bg-brand-500/10 text-brand-400 border-brand-500/30';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <Lightbulb className="w-7 h-7 text-brand-400" />
            Smart Insights Engine
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Algorithmic financial anomaly alerts, category surges, and proactive advice from live records.
          </p>
        </div>

        <Button
          variant="secondary"
          size="md"
          onClick={fetchInsights}
          icon={RefreshCw}
          isLoading={loading}
        >
          Refresh Insights
        </Button>
      </div>

      {/* Financial Health Score Banner */}
      <Card className="p-6 bg-gradient-to-r from-slate-900 via-slate-900 to-[#0e241c] border-brand-500/30">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Automated Financial Diagnostic
            </div>
            <h3 className="text-xl font-bold text-white">
              Dynamic Cash Flow Diagnostic
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 max-w-xl leading-relaxed">
              SpendWise computes month-over-month differentials, budget threshold
              utilizations, and category anomalies to give you data-driven actionable suggestions.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/budgets">
              <Button variant="secondary" size="md">
                Adjust Budgets
              </Button>
            </Link>
            <Link to="/transactions">
              <Button variant="primary" size="md">
                Review Expenses
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      {/* ================= INSIGHTS FEED ================= */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : insights.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {insights.map((item) => {
            const Icon = getIcon(item.icon);
            return (
              <div
                key={item.id}
                className={`p-6 rounded-2xl border backdrop-blur-sm space-y-4 transition-all duration-200 hover:shadow-lg ${getCardStyle(
                  item.type
                )}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2.5 rounded-xl border shrink-0 ${getIconContainerStyle(
                        item.type
                      )}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-white">
                        {item.title}
                      </h4>
                      <Badge variant="neutral" size="xs" className="mt-0.5">
                        {item.category}
                      </Badge>
                    </div>
                  </div>

                  <Badge
                    variant={
                      item.type === 'danger'
                        ? 'danger'
                        : item.type === 'warning'
                        ? 'warning'
                        : item.type === 'success'
                        ? 'success'
                        : 'info'
                    }
                    size="xs"
                    dot={item.type === 'danger' || item.type === 'warning'}
                  >
                    {item.type.toUpperCase()}
                  </Badge>
                </div>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {item.message}
                </p>
              </div>
            );
          })}
        </div>
      ) : (
        <Card className="p-8">
          <EmptyState
            title="No insights generated yet"
            description="Add more daily transactions and category budgets to trigger intelligent algorithms."
            actionText="Add Transaction"
            onAction={() => {}}
          />
        </Card>
      )}
    </div>
  );
};
