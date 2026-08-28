const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');
const SavingsGoal = require('../models/SavingsGoal');

// Helper to format month name
const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

// @desc    Get top-level dashboard financial summary cards & snapshots
// @route   GET /api/analytics/summary
// @access  Private
const getDashboardSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    // 1. All-time balance aggregation
    const allTimeTotals = await Transaction.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
        },
      },
    ]);

    let allTimeIncome = 0;
    let allTimeExpense = 0;
    allTimeTotals.forEach((t) => {
      if (t._id === 'income') allTimeIncome = t.total;
      if (t._id === 'expense') allTimeExpense = t.total;
    });
    const totalBalance = allTimeIncome - allTimeExpense;

    // 2. Current month totals
    const currentMonthTotals = await Transaction.aggregate([
      {
        $match: {
          userId,
          date: { $gte: currentMonthStart, $lte: currentMonthEnd },
        },
      },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
        },
      },
    ]);

    let monthlyIncome = 0;
    let monthlyExpenses = 0;
    currentMonthTotals.forEach((t) => {
      if (t._id === 'income') monthlyIncome = t.total;
      if (t._id === 'expense') monthlyExpenses = t.total;
    });

    const monthlySavings = monthlyIncome - monthlyExpenses;
    const savingsRate =
      monthlyIncome > 0 ? Math.round((monthlySavings / monthlyIncome) * 100) : 0;

    // 3. Recent 5 transactions
    const recentTransactions = await Transaction.find({ userId })
      .sort({ date: -1, _id: -1 })
      .limit(5);

    // 4. Budgets for current month
    const budgets = await Budget.find({
      userId,
      month: now.getMonth() + 1,
      year: now.getFullYear(),
    });

    // 5. Active savings goals
    const goals = await SavingsGoal.find({ userId, isCompleted: false })
      .sort({ targetDate: 1 })
      .limit(3);

    res.status(200).json({
      success: true,
      summary: {
        totalBalance,
        monthlyIncome,
        monthlyExpenses,
        monthlySavings,
        savingsRate,
        allTimeIncome,
        allTimeExpense,
      },
      recentTransactions,
      budgetsCount: budgets.length,
      goalsCount: goals.length,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get monthly income vs expense over last 6-12 months
// @route   GET /api/analytics/monthly
// @access  Private
const getMonthlyTrends = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const monthsCount = parseInt(req.query.months, 10) || 6; // default last 6 months

    const now = new Date();
    // Build array of month boundaries
    const monthlyData = [];

    for (let i = monthsCount - 1; i >= 0; i--) {
      const year = now.getFullYear();
      const monthIndex = now.getMonth() - i;
      const targetDate = new Date(year, monthIndex, 1);
      const targetYear = targetDate.getFullYear();
      const targetMonth = targetDate.getMonth();

      const start = new Date(targetYear, targetMonth, 1);
      const end = new Date(targetYear, targetMonth + 1, 0, 23, 59, 59, 999);

      const totals = await Transaction.aggregate([
        {
          $match: {
            userId,
            date: { $gte: start, $lte: end },
          },
        },
        {
          $group: {
            _id: '$type',
            total: { $sum: '$amount' },
          },
        },
      ]);

      let income = 0;
      let expenses = 0;
      totals.forEach((t) => {
        if (t._id === 'income') income = t.total;
        if (t._id === 'expense') expenses = t.total;
      });

      monthlyData.push({
        month: MONTH_NAMES[targetMonth],
        monthIndex: targetMonth + 1,
        year: targetYear,
        label: `${MONTH_NAMES[targetMonth]} ${targetYear}`,
        income,
        expenses,
        savings: income - expenses,
      });
    }

    res.status(200).json({
      success: true,
      data: monthlyData,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get expense distribution by category
// @route   GET /api/analytics/categories
// @access  Private
const getCategoryBreakdown = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { timeframe = 'month', month, year } = req.query;

    const now = new Date();
    let startDate;
    let endDate;

    if (timeframe === 'month') {
      const targetMonth = month ? parseInt(month, 10) - 1 : now.getMonth();
      const targetYear = year ? parseInt(year, 10) : now.getFullYear();
      startDate = new Date(targetYear, targetMonth, 1);
      endDate = new Date(targetYear, targetMonth + 1, 0, 23, 59, 59, 999);
    } else if (timeframe === 'year') {
      const targetYear = year ? parseInt(year, 10) : now.getFullYear();
      startDate = new Date(targetYear, 0, 1);
      endDate = new Date(targetYear, 11, 31, 23, 59, 59, 999);
    } else {
      // all time
      startDate = new Date(2000, 0, 1);
      endDate = new Date(2099, 11, 31);
    }

    const categories = await Transaction.aggregate([
      {
        $match: {
          userId,
          type: 'expense',
          date: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: '$category',
          totalAmount: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { totalAmount: -1 } },
    ]);

    const totalExpense = categories.reduce((sum, item) => sum + item.totalAmount, 0);

    const enrichedCategories = categories.map((item) => ({
      category: item._id,
      amount: item.totalAmount,
      count: item.count,
      percentage: totalExpense > 0 ? Math.round((item.totalAmount / totalExpense) * 100) : 0,
    }));

    res.status(200).json({
      success: true,
      totalExpense,
      categories: enrichedCategories,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Compare previous month spending vs current month
// @route   GET /api/analytics/month-comparison
// @access  Private
const getMonthComparison = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const now = new Date();

    // Current month
    const currentStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const currentEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    // Previous month
    const prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

    const [currentTotals, prevTotals] = await Promise.all([
      Transaction.aggregate([
        { $match: { userId, date: { $gte: currentStart, $lte: currentEnd } } },
        { $group: { _id: '$type', total: { $sum: '$amount' } } },
      ]),
      Transaction.aggregate([
        { $match: { userId, date: { $gte: prevStart, $lte: prevEnd } } },
        { $group: { _id: '$type', total: { $sum: '$amount' } } },
      ]),
    ]);

    let currentIncome = 0;
    let currentExpense = 0;
    currentTotals.forEach((t) => {
      if (t._id === 'income') currentIncome = t.total;
      if (t._id === 'expense') currentExpense = t.total;
    });

    let prevIncome = 0;
    let prevExpense = 0;
    prevTotals.forEach((t) => {
      if (t._id === 'income') prevIncome = t.total;
      if (t._id === 'expense') prevExpense = t.total;
    });

    // Calculate expense difference & percentage change
    const expenseDiff = currentExpense - prevExpense;
    let expensePercentChange = 0;
    if (prevExpense > 0) {
      expensePercentChange = Math.round(((currentExpense - prevExpense) / prevExpense) * 100 * 10) / 10;
    } else if (currentExpense > 0) {
      expensePercentChange = 100;
    }

    let trend = 'Stable';
    if (expensePercentChange > 2) {
      trend = 'Increasing';
    } else if (expensePercentChange < -2) {
      trend = 'Decreasing';
    }

    res.status(200).json({
      success: true,
      currentMonth: {
        name: MONTH_NAMES[now.getMonth()],
        year: now.getFullYear(),
        income: currentIncome,
        expenses: currentExpense,
        savings: currentIncome - currentExpense,
      },
      previousMonth: {
        name: MONTH_NAMES[prevStart.getMonth()],
        year: prevStart.getFullYear(),
        income: prevIncome,
        expenses: prevExpense,
        savings: prevIncome - prevExpense,
      },
      comparison: {
        expenseDiff,
        expensePercentChange,
        trend,
        isIncreased: expenseDiff > 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardSummary,
  getMonthlyTrends,
  getCategoryBreakdown,
  getMonthComparison,
};
