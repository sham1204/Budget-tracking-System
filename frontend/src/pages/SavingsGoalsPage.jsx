import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { GoalModal } from '../components/modals/GoalModal';
import { DepositModal } from '../components/modals/DepositModal';
import { CardSkeleton } from '../components/ui/Skeleton';
import { useToast } from '../components/ui/Toast';
import { formatCurrency, formatDate } from '../utils/formatters';
import api from '../services/api';
import {
  Target,
  PlusCircle,
  PiggyBank,
  CheckCircle2,
  Calendar,
  Sparkles,
  TrendingUp,
  Edit2,
  Trash2,
  DollarSign,
} from 'lucide-react';

export const SavingsGoalsPage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const currency = user?.currency || 'INR';

  const [goals, setGoals] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  // Goal Modal States
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [isSubmittingGoal, setIsSubmittingGoal] = useState(false);

  // Deposit Modal States
  const [depositGoal, setDepositGoal] = useState(null);
  const [isDepositing, setIsDepositing] = useState(false);

  // Delete State
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchGoals = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/goals');
      if (res.data.success) {
        setGoals(res.data.goals);
        setSummary(res.data.summary);
      }
    } catch (err) {
      toast.error('Failed to load savings goals');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  const handleGoalSubmit = async (payload) => {
    setIsSubmittingGoal(true);
    try {
      if (payload._id) {
        const res = await api.put(`/goals/${payload._id}`, payload);
        if (res.data.success) {
          toast.success('Savings goal updated');
          setIsGoalModalOpen(false);
          setEditingGoal(null);
          fetchGoals();
        }
      } else {
        const res = await api.post('/goals', payload);
        if (res.data.success) {
          toast.success('Savings goal created successfully');
          setIsGoalModalOpen(false);
          fetchGoals();
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save goal');
    } finally {
      setIsSubmittingGoal(false);
    }
  };

  const handleDeposit = async (goalId, amount) => {
    setIsDepositing(true);
    try {
      const res = await api.post(`/goals/${goalId}/deposit`, { amount });
      if (res.data.success) {
        toast.success(res.data.message);
        setDepositGoal(null);
        fetchGoals();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to deposit savings');
    } finally {
      setIsDepositing(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTargetId) return;
    setIsDeleting(true);
    try {
      const res = await api.delete(`/goals/${deleteTargetId}`);
      if (res.data.success) {
        toast.success('Goal deleted successfully');
        setDeleteTargetId(null);
        fetchGoals();
      }
    } catch (err) {
      toast.error('Failed to delete goal');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <Target className="w-7 h-7 text-brand-400" />
            Savings Goals
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Track milestones with automated required monthly savings math.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={() => {
            setEditingGoal(null);
            setIsGoalModalOpen(true);
          }}
          icon={PlusCircle}
          className="shadow-glow-brand font-bold"
        >
          Create Goal
        </Button>
      </div>

      {/* ================= SUMMARY STATS ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-slate-900 to-slate-900/90">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Total Goals
          </span>
          <span className="text-2xl font-extrabold text-white mt-1 block">
            {summary?.totalGoals || 0}
          </span>
          <span className="text-[11px] text-slate-400 mt-0.5 block">
            Active milestones
          </span>
        </Card>

        <Card className="bg-gradient-to-br from-slate-900 to-slate-900/90">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Total Target
          </span>
          <span className="text-2xl font-extrabold text-brand-400 mt-1 block">
            {formatCurrency(summary?.totalTarget || 0, currency)}
          </span>
          <span className="text-[11px] text-slate-400 mt-0.5 block">
            Cumulative target value
          </span>
        </Card>

        <Card className="bg-gradient-to-br from-slate-900 to-slate-900/90">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Saved So Far
          </span>
          <span className="text-2xl font-extrabold text-emerald-400 mt-1 block">
            {formatCurrency(summary?.totalSaved || 0, currency)}
          </span>
          <span className="text-[11px] text-slate-400 mt-0.5 block">
            Deposited funds
          </span>
        </Card>

        <Card className="bg-gradient-to-br from-slate-900 to-slate-900/90">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Overall Progress
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-extrabold text-purple-300">
              {summary?.overallProgress || 0}%
            </span>
            <Badge variant="purple" size="xs">
              {summary?.overallProgress >= 100 ? 'Completed' : 'Building'}
            </Badge>
          </div>
          <span className="text-[11px] text-slate-400 mt-0.5 block">
            Across all active targets
          </span>
        </Card>
      </div>

      {/* ================= GOALS GRID ================= */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : goals.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {goals.map((g) => (
            <Card
              key={g._id}
              className="flex flex-col justify-between space-y-5 relative overflow-hidden group border-slate-800 hover:border-brand-500/40 transition-all"
            >
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold text-slate-100">{g.title}</h3>
                      {g.isCompleted && (
                        <Badge variant="success" size="xs" dot>
                          Achieved
                        </Badge>
                      )}
                    </div>
                    <span className="text-xs text-slate-400 block mt-0.5">
                      Category: {g.category}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingGoal(g);
                        setIsGoalModalOpen(true);
                      }}
                      title="Edit Goal"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-brand-400 hover:bg-slate-800 transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTargetId(g._id)}
                      title="Delete Goal"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Savings Amounts */}
                <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Current Savings:</span>
                    <span className="font-extrabold text-emerald-400 text-sm">
                      {formatCurrency(g.currentAmount, currency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Target Amount:</span>
                    <span className="font-bold text-slate-200">
                      {formatCurrency(g.targetAmount, currency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-800/80">
                    <span className="text-slate-400">Remaining to Save:</span>
                    <span className="font-bold text-rose-300">
                      {formatCurrency(g.remainingAmount, currency)}
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-medium">Progress</span>
                    <span className="font-bold text-brand-400">
                      {g.progressPercentage}%
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700/50">
                    <div
                      className="h-full bg-gradient-to-r from-brand-500 to-teal-400 rounded-full transition-all duration-500"
                      style={{ width: `${g.progressPercentage}%` }}
                    />
                  </div>
                </div>

                {/* Target Date & Savings Math Advice */}
                <div className="space-y-2 pt-1">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span>Target Date: {g.targetDateFormatted}</span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs font-medium leading-relaxed">
                    💡 {g.savingAdvice}
                  </div>
                </div>
              </div>

              {/* Action: Add Money / Deposit */}
              <div className="pt-3 border-t border-slate-800/80">
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => setDepositGoal(g)}
                  icon={PiggyBank}
                  className="w-full font-bold hover:border-brand-500/40 hover:text-brand-400"
                >
                  Deposit Money
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-8">
          <EmptyState
            title="No savings goals yet"
            description="Create your first financial goal to track progress and get automated monthly saving targets calculated."
            actionText="Create Goal"
            onAction={() => {
              setEditingGoal(null);
              setIsGoalModalOpen(true);
            }}
          />
        </Card>
      )}

      {/* Modals */}
      <GoalModal
        isOpen={isGoalModalOpen}
        onClose={() => {
          setIsGoalModalOpen(false);
          setEditingGoal(null);
        }}
        onSubmit={handleGoalSubmit}
        initialData={editingGoal}
        isLoading={isSubmittingGoal}
      />

      <DepositModal
        isOpen={!!depositGoal}
        onClose={() => setDepositGoal(null)}
        onDeposit={handleDeposit}
        goal={depositGoal}
        currency={currency}
        isLoading={isDepositing}
      />

      <ConfirmDialog
        isOpen={!!deleteTargetId}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Savings Goal"
        message="Are you sure you want to delete this savings goal? Any deposited amount records will be discarded."
        confirmText="Delete Goal"
        isLoading={isDeleting}
      />
    </div>
  );
};
