import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Select } from '../components/ui/Select';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { BudgetModal } from '../components/modals/BudgetModal';
import { BudgetProgressBar } from '../components/ui/BudgetProgressBar';
import { TableSkeleton } from '../components/ui/Skeleton';
import { useToast } from '../components/ui/Toast';
import { formatCurrency } from '../utils/formatters';
import api from '../services/api';
import {
  PieChart as PieChartIcon,
  PlusCircle,
  Calendar,
  AlertTriangle,
  AlertCircle,
  Edit2,
  Trash2,
  TrendingDown,
  ShieldCheck,
} from 'lucide-react';

const MONTHS = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' },
];

export const BudgetsPage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const currency = user?.currency || 'INR';

  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());

  const [budgets, setBudgets] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete State
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchBudgets = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/budgets', {
        params: {
          month: selectedMonth,
          year: selectedYear,
        },
      });

      if (res.data.success) {
        setBudgets(res.data.budgets);
        setSummary(res.data.summary);
      }
    } catch (err) {
      toast.error('Failed to load budgets');
    } finally {
      setLoading(false);
    }
  }, [selectedMonth, selectedYear, toast]);

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets]);

  const handleModalSubmit = async (payload) => {
    setIsSubmitting(true);
    try {
      if (payload._id) {
        const res = await api.put(`/budgets/${payload._id}`, payload);
        if (res.data.success) {
          toast.success('Budget updated successfully');
          setIsModalOpen(false);
          setEditingBudget(null);
          fetchBudgets();
        }
      } else {
        const res = await api.post('/budgets', payload);
        if (res.data.success) {
          toast.success('Budget created successfully');
          setIsModalOpen(false);
          fetchBudgets();
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Budget submission failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTargetId) return;
    setIsDeleting(true);
    try {
      const res = await api.delete(`/budgets/${deleteTargetId}`);
      if (res.data.success) {
        toast.success('Budget deleted successfully');
        setDeleteTargetId(null);
        fetchBudgets();
      }
    } catch (err) {
      toast.error('Failed to delete budget');
    } finally {
      setIsDeleting(false);
    }
  };

  const currentMonthLabel =
    MONTHS.find((m) => m.value === selectedMonth)?.label || 'Month';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <PieChartIcon className="w-7 h-7 text-brand-400" />
            Budget Planner
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Establish monthly category limits and monitor proactive threshold alerts.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Month/Year selector */}
          <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-800 p-1 rounded-xl text-xs">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="bg-transparent text-slate-200 px-2.5 py-1 focus:outline-none cursor-pointer"
            >
              {MONTHS.map((m) => (
                <option key={m.value} value={m.value} className="bg-slate-900">
                  {m.label}
                </option>
              ))}
            </select>
            <span className="text-slate-600">|</span>
            <input
              type="number"
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="bg-transparent text-slate-200 w-16 px-2 py-1 focus:outline-none text-center"
            />
          </div>

          <Button
            variant="primary"
            size="md"
            onClick={() => {
              setEditingBudget(null);
              setIsModalOpen(true);
            }}
            icon={PlusCircle}
            className="shadow-glow-brand font-bold"
          >
            Create Budget
          </Button>
        </div>
      </div>

      {/* ================= SUMMARY STATS CARDS ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-slate-900 to-slate-900/90">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Total Budgeted
          </span>
          <span className="text-2xl font-extrabold text-white mt-1 block">
            {formatCurrency(summary?.totalBudget || 0, currency)}
          </span>
          <span className="text-[11px] text-slate-400 mt-0.5 block">
            Across {budgets.length} categories
          </span>
        </Card>

        <Card className="bg-gradient-to-br from-slate-900 to-slate-900/90">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Total Spent
          </span>
          <span className="text-2xl font-extrabold text-rose-400 mt-1 block">
            {formatCurrency(summary?.totalSpent || 0, currency)}
          </span>
          <span className="text-[11px] text-slate-400 mt-0.5 block">
            In {currentMonthLabel} {selectedYear}
          </span>
        </Card>

        <Card className="bg-gradient-to-br from-slate-900 to-slate-900/90">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Remaining Buffer
          </span>
          <span className="text-2xl font-extrabold text-brand-400 mt-1 block">
            {formatCurrency(summary?.totalRemaining || 0, currency)}
          </span>
          <span className="text-[11px] text-slate-400 mt-0.5 block">
            Available to spend
          </span>
        </Card>

        <Card className="bg-gradient-to-br from-slate-900 to-slate-900/90">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Overall Usage
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-extrabold text-indigo-300">
              {summary?.overallUsagePercentage || 0}%
            </span>
            <Badge
              variant={
                summary?.overallUsagePercentage >= 100
                  ? 'danger'
                  : summary?.overallUsagePercentage >= 80
                  ? 'warning'
                  : 'success'
              }
              size="xs"
            >
              {summary?.overallUsagePercentage >= 100
                ? 'Exceeded'
                : summary?.overallUsagePercentage >= 80
                ? 'Near Limit'
                : 'Safe'}
            </Badge>
          </div>
          <span className="text-[11px] text-slate-400 mt-0.5 block">
            Aggregated utilization
          </span>
        </Card>
      </div>

      {/* ================= BUDGETS LIST & CARDS ================= */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="p-6"><TableSkeleton rows={3} /></Card>
          <Card className="p-6"><TableSkeleton rows={3} /></Card>
        </div>
      ) : budgets.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {budgets.map((b) => {
            const isExceeded = b.usagePercentage >= 100;
            const isApproaching = b.usagePercentage >= 80 && b.usagePercentage < 100;

            return (
              <Card
                key={b._id}
                className="space-y-4 relative overflow-hidden group"
              >
                {/* Header with Category & Actions */}
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                      <span>{b.category}</span>
                      {isExceeded ? (
                        <Badge variant="danger" size="xs" dot>
                          Exceeded
                        </Badge>
                      ) : isApproaching ? (
                        <Badge variant="warning" size="xs" dot>
                          Warning
                        </Badge>
                      ) : (
                        <Badge variant="success" size="xs">
                          On Track
                        </Badge>
                      )}
                    </h3>
                    <p className="text-xs text-slate-400">
                      Budget: {formatCurrency(b.amount, currency)} / month
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingBudget(b);
                        setIsModalOpen(true);
                      }}
                      title="Edit Budget"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-brand-400 hover:bg-slate-800 transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTargetId(b._id)}
                      title="Delete Budget"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Progress Bar & Alert */}
                <BudgetProgressBar
                  category={b.category}
                  spent={b.spent}
                  amount={b.amount}
                  currency={currency}
                  showWarning={true}
                />
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="p-8">
          <EmptyState
            title="You haven't created a budget yet."
            description={`Set up monthly limits for ${currentMonthLabel} ${selectedYear} to prevent overspending and receive automated warning alerts.`}
            actionText="Create First Budget"
            onAction={() => {
              setEditingBudget(null);
              setIsModalOpen(true);
            }}
          />
        </Card>
      )}

      {/* Modals */}
      <BudgetModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingBudget(null);
        }}
        onSubmit={handleModalSubmit}
        initialData={editingBudget}
        selectedMonth={selectedMonth}
        selectedYear={selectedYear}
        isLoading={isSubmitting}
      />

      <ConfirmDialog
        isOpen={!!deleteTargetId}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Budget Limit"
        message="Are you sure you want to delete this category budget? This will not delete your recorded transactions."
        confirmText="Delete Budget"
        isLoading={isDeleting}
      />
    </div>
  );
};
