import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Select } from '../components/ui/Select';
import { EmptyState } from '../components/ui/EmptyState';
import { CardSkeleton } from '../components/ui/Skeleton';
import { formatCurrency, getCategoryColor } from '../utils/formatters';
import api from '../services/api';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  PieChart as PieChartIcon,
  Calendar,
  Layers,
  ArrowUpRight,
  ArrowDownLeft,
  DollarSign,
  Activity,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

export const AnalyticsPage = () => {
  const { user } = useAuth();
  const currency = user?.currency || 'INR';

  const [monthsCount, setMonthsCount] = useState(6);
  const [categoryTimeframe, setCategoryTimeframe] = useState('month');

  const [monthlyData, setMonthlyData] = useState([]);
  const [categoriesData, setCategoriesData] = useState([]);
  const [monthComparison, setMonthComparison] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      const [monthlyRes, catRes, compRes] = await Promise.all([
        api.get(`/analytics/monthly?months=${monthsCount}`),
        api.get(`/analytics/categories?timeframe=${categoryTimeframe}`),
        api.get('/analytics/month-comparison'),
      ]);

      if (monthlyRes.data.success) setMonthlyData(monthlyRes.data.data);
      if (catRes.data.success) setCategoriesData(catRes.data.categories);
      if (compRes.data.success) setMonthComparison(compRes.data);
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setLoading(false);
    }
  }, [monthsCount, categoryTimeframe]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const totalExpense = categoriesData.reduce((sum, c) => sum + c.amount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <BarChart3 className="w-7 h-7 text-brand-400" />
            Financial Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Deep analysis of multi-month cash flows, category allocations, and trends.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 p-1 rounded-xl text-xs">
          <span className="text-slate-400 pl-2">Timeframe:</span>
          <button
            type="button"
            onClick={() => setMonthsCount(6)}
            className={`py-1 px-3 rounded-lg font-semibold transition-all ${
              monthsCount === 6
                ? 'bg-brand-500 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Last 6 Months
          </button>
          <button
            type="button"
            onClick={() => setMonthsCount(12)}
            className={`py-1 px-3 rounded-lg font-semibold transition-all ${
              monthsCount === 12
                ? 'bg-brand-500 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Last 12 Months
          </button>
        </div>
      </div>

      {/* ================= MONTH-OVER-MONTH COMPARISON CARD ================= */}
      {monthComparison && (
        <Card className="p-6 bg-gradient-to-r from-slate-900 via-slate-900 to-[#10201d] border-slate-800">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Month-over-Month Comparison
                </span>
                <Badge
                  variant={
                    monthComparison.comparison.trend === 'Increasing'
                      ? 'warning'
                      : monthComparison.comparison.trend === 'Decreasing'
                      ? 'success'
                      : 'neutral'
                  }
                  size="xs"
                >
                  {monthComparison.comparison.trend} Trend
                </Badge>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                {monthComparison.previousMonth.name} vs {monthComparison.currentMonth.name} Spending
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 max-w-xl leading-relaxed">
                {monthComparison.comparison.isIncreased ? (
                  <>
                    Spending increased by{' '}
                    <strong className="text-rose-400">
                      {monthComparison.comparison.expensePercentChange}%
                    </strong>{' '}
                    (+{formatCurrency(monthComparison.comparison.expenseDiff, currency)})
                    compared to previous month.
                  </>
                ) : (
                  <>
                    Spending decreased by{' '}
                    <strong className="text-emerald-400">
                      {Math.abs(monthComparison.comparison.expensePercentChange)}%
                    </strong>{' '}
                    (-{formatCurrency(Math.abs(monthComparison.comparison.expenseDiff), currency)})
                    compared to previous month.
                  </>
                )}
              </p>
            </div>

            {/* Comparison Metrics Pill */}
            <div className="flex items-center gap-4 sm:gap-8 p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
              <div>
                <span className="text-[11px] text-slate-400 block font-semibold">
                  {monthComparison.previousMonth.name} {monthComparison.previousMonth.year}
                </span>
                <span className="text-lg font-extrabold text-slate-300">
                  {formatCurrency(monthComparison.previousMonth.expenses, currency)}
                </span>
              </div>
              <div className="h-8 w-px bg-slate-800" />
              <div>
                <span className="text-[11px] text-slate-400 block font-semibold">
                  {monthComparison.currentMonth.name} {monthComparison.currentMonth.year}
                </span>
                <span className="text-lg font-extrabold text-white">
                  {formatCurrency(monthComparison.currentMonth.expenses, currency)}
                </span>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* ================= CASHFLOW BAR CHART: INCOME VS EXPENSES ================= */}
      <Card className="space-y-4">
        <CardHeader
          title="Income vs Expenses Cashflow"
          subtitle={`Multi-month comparison over the last ${monthsCount} months`}
          icon={Activity}
        />
        {monthlyData.length > 0 ? (
          <div className="h-80 w-full pt-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} barGap={6}>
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
                <Legend
                  verticalAlign="top"
                  align="right"
                  iconType="circle"
                  wrapperStyle={{ paddingBottom: '16px', fontSize: '12px' }}
                />
                <Bar
                  dataKey="income"
                  name="Total Inflow (Income)"
                  fill="#10b981"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="expenses"
                  name="Total Outflow (Expense)"
                  fill="#f43f5e"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyState
            title="No cash flow data"
            description="Add income and expense transactions to generate cash flow charts."
          />
        )}
      </Card>

      {/* ================= CATEGORY ALLOCATION BREAKDOWN ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category Pie/Donut Chart */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <CardHeader
              title="Category Breakdown"
              subtitle="Spending share by category"
              icon={PieChartIcon}
            />
            <div className="flex gap-1 bg-slate-950 p-1 rounded-xl text-xs border border-slate-800">
              <button
                type="button"
                onClick={() => setCategoryTimeframe('month')}
                className={`px-2.5 py-1 rounded-lg ${
                  categoryTimeframe === 'month'
                    ? 'bg-slate-800 text-brand-400 font-bold'
                    : 'text-slate-400'
                }`}
              >
                Month
              </button>
              <button
                type="button"
                onClick={() => setCategoryTimeframe('year')}
                className={`px-2.5 py-1 rounded-lg ${
                  categoryTimeframe === 'year'
                    ? 'bg-slate-800 text-brand-400 font-bold'
                    : 'text-slate-400'
                }`}
              >
                Year
              </button>
            </div>
          </div>

          {categoriesData.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoriesData}
                    dataKey="amount"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                  >
                    {categoriesData.map((entry, index) => (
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
          ) : (
            <EmptyState
              title="No category spending"
              description="No expense transactions found for this timeframe."
            />
          )}
        </Card>

        {/* Category Ranked Table */}
        <Card className="lg:col-span-2 space-y-4">
          <CardHeader
            title="Spending Ranked by Category"
            subtitle={`Total spend: ${formatCurrency(totalExpense, currency)}`}
            icon={Layers}
          />

          {categoriesData.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-950/60 border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider font-bold">
                  <tr>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Transactions</th>
                    <th className="py-3 px-4">Percentage Share</th>
                    <th className="py-3 px-4 text-right">Total Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {categoriesData.map((c) => (
                    <tr
                      key={c.category}
                      className="hover:bg-slate-800/20 transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="w-3 h-3 rounded-full shrink-0"
                            style={{
                              backgroundColor: getCategoryColor(c.category),
                            }}
                          />
                          <span className="font-bold text-slate-100">
                            {c.category}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-400">
                        {c.count} records
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-24 h-2 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${c.percentage}%`,
                                backgroundColor: getCategoryColor(c.category),
                              }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-slate-300">
                            {c.percentage}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-extrabold text-slate-100">
                        {formatCurrency(c.amount, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              title="No records found"
              description="Record your expenses to generate detailed category share metrics."
            />
          )}
        </Card>
      </div>
    </div>
  );
};
