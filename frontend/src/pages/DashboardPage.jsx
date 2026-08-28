import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { BudgetProgressBar } from '../components/ui/BudgetProgressBar';
import { EmptyState } from '../components/ui/EmptyState';
import { CardSkeleton, TableSkeleton } from '../components/ui/Skeleton';
import { formatCurrency, formatDate, getCategoryColor } from '../utils/formatters';
import api from '../services/api';
import {
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  PiggyBank,
  TrendingUp,
  Receipt,
  PieChart as PieChartIcon,
  Target,
  Sparkles,
  ArrowRight,
  PlusCircle,
  AlertCircle,
  AlertTriangle,
  Lightbulb,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

export const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);
  const [monthlyTrends, setMonthlyTrends] = useState([]);
  const [categoryBreakdown, setCategoryBreakdown] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [goals, setGoals] = useState([]);
  const [insights, setInsights] = useState([]);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const [
        summaryRes,
        trendsRes,
        catRes,
        budgetsRes,
        goalsRes,
        insightsRes,
      ] = await Promise.all([
        api.get('/analytics/summary'),
        api.get('/analytics/monthly?months=6'),
        api.get('/analytics/categories?timeframe=month'),
        api.get('/budgets'),
        api.get('/goals'),
        api.get('/insights'),
      ]);

      if (summaryRes.data.success) setSummary(summaryRes.data);
      if (trendsRes.data.success) setMonthlyTrends(trendsRes.data.data);
      if (catRes.data.success) setCategoryBreakdown(catRes.data.categories);
      if (budgetsRes.data.success) setBudgets(budgetsRes.data.budgets);
      if (goalsRes.data.success) setGoals(goalsRes.data.goals);
      if (insightsRes.data.success) setInsights(insightsRes.data.insights);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();

    // Listen to global data update event
    const handleDataUpdate = () => {
      fetchDashboardData();
    };
    window.addEventListener('spendwise_data_updated', handleDataUpdate);
    return () => {
      window.removeEventListener('spendwise_data_updated', handleDataUpdate);
    };
  }, [fetchDashboardData]);

  // Greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const currency = user?.currency || 'INR';

  // High priority insight for top alert banner
  const topInsight = insights.find(
    (i) => i.type === 'danger' || i.type === 'warning'
  ) || insights[0];

  return (
    <div className="space-y-6">
      {/* ================= HEADER GREETING & SMART BANNER ================= */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {getGreeting()}, {user?.name?.split(' ')[0] || 'User'} 👋
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Here's your live financial overview and cash flow summary.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link to="/transactions">
            <Button variant="secondary" size="md" icon={Receipt}>
              View Ledger
            </Button>
          </Link>
        </div>
      </div>

      {/* Top Smart Insight Alert Banner */}
      {topInsight && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-brand-950/40 border border-slate-800 flex items-center justify-between gap-4 animate-fade-in shadow-sm">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="p-2 rounded-xl bg-brand-500/10 text-brand-400 border border-brand-500/20 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                <span>{topInsight.title}</span>
                <span className="text-[10px] px-2 py-0.2 rounded-full bg-brand-500/20 text-brand-300 font-semibold">
                  {topInsight.category}
                </span>
              </span>
              <p className="text-xs text-slate-300 truncate mt-0.5">
                {topInsight.message}
              </p>
            </div>
          </div>
          <Link
            to="/insights"
            className="text-xs font-semibold text-brand-400 hover:text-brand-300 shrink-0 flex items-center gap-1 transition-colors"
          >
            <span>All Insights</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* ================= 4 FINANCIAL SUMMARY CARDS ================= */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Total Balance */}
          <Card className="relative overflow-hidden bg-gradient-to-br from-slate-900 to-slate-900/90">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Total Balance
              </span>
              <div className="p-2 rounded-xl bg-brand-500/10 text-brand-400 border border-brand-500/20">
                <Wallet className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                {formatCurrency(summary?.summary?.totalBalance || 0, currency)}
              </span>
              <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                <span>Net all-time cumulative cash flow</span>
              </p>
            </div>
          </Card>

          {/* Card 2: Monthly Income */}
          <Card className="bg-gradient-to-br from-slate-900 to-slate-900/90">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Monthly Income
              </span>
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <ArrowUpRight className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-2xl sm:text-3xl font-extrabold text-emerald-400 tracking-tight">
                {formatCurrency(summary?.summary?.monthlyIncome || 0, currency)}
              </span>
              <p className="text-xs text-slate-400 mt-1">
                Current month logged inflows
              </p>
            </div>
          </Card>

          {/* Card 3: Monthly Expenses */}
          <Card className="bg-gradient-to-br from-slate-900 to-slate-900/90">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Monthly Expenses
              </span>
              <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
                <ArrowDownLeft className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-2xl sm:text-3xl font-extrabold text-rose-400 tracking-tight">
                {formatCurrency(summary?.summary?.monthlyExpenses || 0, currency)}
              </span>
              <p className="text-xs text-slate-400 mt-1">
                Current month recorded spend
              </p>
            </div>
          </Card>

          {/* Card 4: Monthly Savings */}
          <Card className="bg-gradient-to-br from-slate-900 to-slate-900/90">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Monthly Savings
              </span>
              <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                <PiggyBank className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-extrabold text-indigo-300 tracking-tight">
                  {formatCurrency(summary?.summary?.monthlySavings || 0, currency)}
                </span>
                <Badge variant="purple" size="xs">
                  {summary?.summary?.savingsRate || 0}% rate
                </Badge>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Income minus expenses
              </p>
            </div>
          </Card>
        </div>
      )}

      {/* ================= CHARTS SECTION: CASHFLOW & CATEGORY ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Monthly Cashflow Trend */}
        <Card className="lg:col-span-2 space-y-4">
          <CardHeader
            title="Cash Flow Dynamics"
            subtitle="6-Month Income vs Expenses progression"
            icon={TrendingUp}
            action={
              <Link
                to="/analytics"
                className="text-xs font-semibold text-brand-400 hover:text-brand-300 flex items-center gap-1"
              >
                <span>Deep Dive</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            }
          />
          {monthlyTrends.length > 0 ? (
            <div className="h-64 sm:h-72 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyTrends}>
                  <defs>
                    <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="month"
                    stroke="#64748b"
                    fontSize={12}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="#64748b"
                    fontSize={12}
                    tickLine={false}
                    tickFormatter={(val) => `₹${(val / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                    formatter={(val) => formatCurrency(val, currency)}
                  />
                  <Area
                    type="monotone"
                    dataKey="income"
                    name="Income"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#incomeGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="expenses"
                    name="Expenses"
                    stroke="#f43f5e"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#expenseGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              title="No historical cashflow data"
              description="Add your monthly income and expenses to visualize trend curves."
            />
          )}
        </Card>

        {/* Right 1 Col: Category Donut Breakdown */}
        <Card className="space-y-4">
          <CardHeader
            title="Spending Distribution"
            subtitle="Current month expense share"
            icon={PieChartIcon}
          />
          {categoryBreakdown.length > 0 ? (
            <div className="space-y-4">
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryBreakdown}
                      dataKey="amount"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={72}
                      paddingAngle={3}
                    >
                      {categoryBreakdown.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={getCategoryColor(entry.category)}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                      formatter={(val) => formatCurrency(val, currency)}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Category Top 4 legend */}
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {categoryBreakdown.slice(0, 4).map((cat) => (
                  <div
                    key={cat.category}
                    className="flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{
                          backgroundColor: getCategoryColor(cat.category),
                        }}
                      />
                      <span className="text-slate-300 font-medium truncate max-w-[100px]">
                        {cat.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-100">
                        {formatCurrency(cat.amount, currency)}
                      </span>
                      <span className="text-[10px] text-slate-500 font-bold w-7 text-right">
                        {cat.percentage}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <EmptyState
              title="No expenses logged this month"
              description="Record your expenses to generate category donut charts."
            />
          )}
        </Card>
      </div>

      {/* ================= RECENT TRANSACTIONS & BUDGET HEALTH ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Transactions (2 cols) */}
        <Card className="lg:col-span-2 space-y-4">
          <CardHeader
            title="Recent Ledger Entries"
            subtitle="Latest transactions recorded in your account"
            icon={Receipt}
            action={
              <Link
                to="/transactions"
                className="text-xs font-semibold text-brand-400 hover:text-brand-300 flex items-center gap-1"
              >
                <span>View All ({summary?.recentTransactions?.length || 0})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            }
          />

          {loading ? (
            <TableSkeleton rows={4} />
          ) : summary?.recentTransactions?.length > 0 ? (
            <div className="divide-y divide-slate-800/80">
              {summary.recentTransactions.map((tx) => {
                const isIncome = tx.type === 'income';
                return (
                  <div
                    key={tx._id}
                    className="py-3.5 flex items-center justify-between gap-3 group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`p-2.5 rounded-xl border flex items-center justify-center shrink-0 ${
                          isIncome
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                        }`}
                      >
                        {isIncome ? (
                          <ArrowUpRight className="w-4 h-4" />
                        ) : (
                          <ArrowDownLeft className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs sm:text-sm font-bold text-slate-100 truncate">
                            {tx.description || tx.category}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-800 text-slate-400 border border-slate-700 font-medium">
                            {tx.category}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {formatDate(tx.date)} • {tx.paymentMethod}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`text-xs sm:text-sm font-bold ${
                          isIncome ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {isIncome ? '+' : '-'}
                        {formatCurrency(tx.amount, currency)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              title="No transactions yet"
              description="Start tracking your finances by adding your first transaction."
              actionText="Add Transaction"
              onAction={() => navigate('/transactions')}
            />
          )}
        </Card>

        {/* Active Budgets & Goals (1 col) */}
        <div className="space-y-6">
          {/* Budgets Snapshot */}
          <Card className="space-y-4">
            <CardHeader
              title="Budget Watch"
              subtitle="Monthly limits & alert status"
              icon={PieChartIcon}
              action={
                <Link
                  to="/budgets"
                  className="text-xs font-semibold text-brand-400 hover:text-brand-300 flex items-center gap-1"
                >
                  <span>Manage</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              }
            />

            {budgets.length > 0 ? (
              <div className="space-y-4">
                {budgets.slice(0, 3).map((b) => (
                  <BudgetProgressBar
                    key={b._id}
                    category={b.category}
                    spent={b.spent}
                    amount={b.amount}
                    currency={currency}
                    showWarning={true}
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                title="No active budgets"
                description="You haven't created a budget yet. Create your first monthly budget."
                actionText="Create Budget"
                onAction={() => navigate('/budgets')}
              />
            )}
          </Card>

          {/* Goals Snapshot */}
          <Card className="space-y-4">
            <CardHeader
              title="Savings Goals"
              subtitle="Progress towards your milestones"
              icon={Target}
              action={
                <Link
                  to="/goals"
                  className="text-xs font-semibold text-brand-400 hover:text-brand-300 flex items-center gap-1"
                >
                  <span>All Goals</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              }
            />

            {goals.length > 0 ? (
              <div className="space-y-3.5">
                {goals.slice(0, 2).map((g) => (
                  <div
                    key={g._id}
                    className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-100">{g.title}</span>
                      <Badge variant={g.isCompleted ? 'success' : 'purple'} size="xs">
                        {g.progressPercentage}%
                      </Badge>
                    </div>
                    <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-purple-500 to-brand-400 rounded-full transition-all duration-500"
                        style={{ width: `${g.progressPercentage}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>{formatCurrency(g.currentAmount, currency)} saved</span>
                      <span>Target: {formatCurrency(g.targetAmount, currency)}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                title="No savings goals yet"
                description="Create a goal and start building towards it."
                actionText="Create Goal"
                onAction={() => navigate('/goals')}
              />
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
