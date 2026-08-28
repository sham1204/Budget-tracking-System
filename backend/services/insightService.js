const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');

/**
 * Smart Insights Engine
 * Evaluates authenticated user's real transactions and budgets to generate actionable financial insights.
 */
class InsightService {
  /**
   * Generates a full array of personalized smart insights
   */
  static async generateInsights(userId) {
    const insights = [];
    const now = new Date();

    // 1. Define current and previous month date boundaries
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

    // 3 Months ago for rolling averages
    const threeMonthsAgoStart = new Date(now.getFullYear(), now.getMonth() - 3, 1);

    // Fetch user transactions
    const [
      currentExpenses,
      prevExpenses,
      currentIncome,
      prevIncome,
      threeMonthExpenses,
      budgets,
    ] = await Promise.all([
      Transaction.find({
        userId,
        type: 'expense',
        date: { $gte: currentMonthStart, $lte: currentMonthEnd },
      }),
      Transaction.find({
        userId,
        type: 'expense',
        date: { $gte: prevMonthStart, $lte: prevMonthEnd },
      }),
      Transaction.find({
        userId,
        type: 'income',
        date: { $gte: currentMonthStart, $lte: currentMonthEnd },
      }),
      Transaction.find({
        userId,
        type: 'income',
        date: { $gte: prevMonthStart, $lte: prevMonthEnd },
      }),
      Transaction.find({
        userId,
        type: 'expense',
        date: { $gte: threeMonthsAgoStart, $lte: currentMonthEnd },
      }),
      Budget.find({
        userId,
        month: now.getMonth() + 1,
        year: now.getFullYear(),
      }),
    ]);

    // Check if user has any transactions
    const totalTransactionsCount = await Transaction.countDocuments({ userId });
    if (totalTransactionsCount === 0) {
      return [
        {
          id: 'getting-started',
          type: 'info',
          title: 'Welcome to SpendWise Insights! 🚀',
          message: 'Add your first income and expense transactions to unlock automated spending analysis, category surge alerts, and financial health advice.',
          category: 'General',
          icon: 'Sparkles',
          priority: 1,
        },
      ];
    }

    const currentExpenseTotal = currentExpenses.reduce((sum, t) => sum + t.amount, 0);
    const prevExpenseTotal = prevExpenses.reduce((sum, t) => sum + t.amount, 0);
    const currentIncomeTotal = currentIncome.reduce((sum, t) => sum + t.amount, 0);
    const prevIncomeTotal = prevIncome.reduce((sum, t) => sum + t.amount, 0);

    // Rule 1: Overall Month-over-Month Expense Trend
    if (prevExpenseTotal > 0 && currentExpenseTotal > 0) {
      const expenseDelta = currentExpenseTotal - prevExpenseTotal;
      const expenseDeltaPct = Math.round((expenseDelta / prevExpenseTotal) * 100);

      if (expenseDeltaPct < -5) {
        insights.push({
          id: 'expense-decrease',
          type: 'success',
          title: 'Expenses Decreased 👏',
          message: `Great! Your expenses decreased by ${Math.abs(expenseDeltaPct)}% compared with last month (₹${currentExpenseTotal.toLocaleString()} vs ₹${prevExpenseTotal.toLocaleString()}).`,
          category: 'Spending Trend',
          icon: 'TrendingDown',
          priority: 2,
        });
      } else if (expenseDeltaPct > 15) {
        insights.push({
          id: 'expense-surge',
          type: 'warning',
          title: 'Overall Spending Surge ⚠️',
          message: `Your total spending is ${expenseDeltaPct}% higher than last month. Keep an eye on non-essential purchases.`,
          category: 'Spending Trend',
          icon: 'TrendingUp',
          priority: 2,
        });
      }
    }

    // Rule 2: Savings Rate Shift
    const currentSavingsRate =
      currentIncomeTotal > 0
        ? Math.round(((currentIncomeTotal - currentExpenseTotal) / currentIncomeTotal) * 100)
        : 0;

    const prevSavingsRate =
      prevIncomeTotal > 0
        ? Math.round(((prevIncomeTotal - prevExpenseTotal) / prevIncomeTotal) * 100)
        : 0;

    if (prevIncomeTotal > 0 && currentIncomeTotal > 0) {
      const savingsRateDiff = currentSavingsRate - prevSavingsRate;
      if (savingsRateDiff >= 5) {
        insights.push({
          id: 'savings-rate-improved',
          type: 'success',
          title: 'Savings Rate Improved 🎯',
          message: `Your savings rate improved by ${savingsRateDiff}% this month! You are currently saving ${currentSavingsRate}% of your income.`,
          category: 'Savings',
          icon: 'Target',
          priority: 2,
        });
      } else if (savingsRateDiff <= -10) {
        insights.push({
          id: 'savings-rate-dropped',
          type: 'warning',
          title: 'Savings Rate Dropped ⚠️',
          message: `Your savings rate decreased from ${prevSavingsRate}% to ${currentSavingsRate}%. Consider reviewing recent large expenses.`,
          category: 'Savings',
          icon: 'AlertTriangle',
          priority: 3,
        });
      }
    } else if (currentIncomeTotal > 0 && currentSavingsRate >= 30) {
      insights.push({
        id: 'healthy-savings-rate',
        type: 'success',
        title: 'Healthy Savings Rate 🌟',
        message: `You are saving ${currentSavingsRate}% of your monthly income, exceeding the recommended 20% benchmark.`,
        category: 'Savings',
        icon: 'Award',
        priority: 3,
      });
    }

    // Rule 3: Category Spending Surge (Month vs Month)
    const currentCatMap = {};
    currentExpenses.forEach((t) => {
      currentCatMap[t.category] = (currentCatMap[t.category] || 0) + t.amount;
    });

    const prevCatMap = {};
    prevExpenses.forEach((t) => {
      prevCatMap[t.category] = (prevCatMap[t.category] || 0) + t.amount;
    });

    for (const [category, currentSpent] of Object.entries(currentCatMap)) {
      const prevSpent = prevCatMap[category] || 0;
      if (prevSpent > 0 && currentSpent > 500) {
        const catChangePct = Math.round(((currentSpent - prevSpent) / prevSpent) * 100);
        if (catChangePct >= 25) {
          insights.push({
            id: `cat-surge-${category.toLowerCase().replace(/\s+/g, '-')}`,
            type: 'warning',
            title: `${category} Spending Spike ⚠️`,
            message: `${category} spending increased by ${catChangePct}% this month (₹${currentSpent.toLocaleString()} vs ₹${prevSpent.toLocaleString()}).`,
            category: 'Category Surge',
            icon: 'AlertCircle',
            priority: 2,
          });
        }
      }
    }

    // Rule 4: Category vs 3-Month Average
    const threeMonthCatMap = {};
    threeMonthExpenses.forEach((t) => {
      threeMonthCatMap[t.category] = (threeMonthCatMap[t.category] || 0) + t.amount;
    });

    for (const [category, currentSpent] of Object.entries(currentCatMap)) {
      const threeMonthTotal = threeMonthCatMap[category] || currentSpent;
      const monthlyAvg = Math.round(threeMonthTotal / 3);

      if (monthlyAvg > 0 && currentSpent > monthlyAvg * 1.3 && currentSpent > 1000) {
        insights.push({
          id: `above-avg-${category.toLowerCase().replace(/\s+/g, '-')}`,
          type: 'info',
          title: `High ${category} Spend 💡`,
          message: `You spent ₹${currentSpent.toLocaleString()} on ${category}, which is higher than your recent monthly average of ₹${monthlyAvg.toLocaleString()}.`,
          category: 'Spending Anomaly',
          icon: 'Lightbulb',
          priority: 3,
        });
      }
    }

    // Rule 5: Budget Utilization Alerts
    for (const budget of budgets) {
      const spent = currentCatMap[budget.category] || 0;
      const usagePct = budget.amount > 0 ? Math.round((spent / budget.amount) * 100) : 0;

      if (usagePct >= 100) {
        insights.push({
          id: `budget-exceeded-${budget._id}`,
          type: 'danger',
          title: `Budget Exceeded 🚨`,
          message: `Your ${budget.category} budget has been exceeded! Spent ₹${spent.toLocaleString()} of ₹${budget.amount.toLocaleString()} limit.`,
          category: 'Budget Alert',
          icon: 'ShieldAlert',
          priority: 1,
        });
      } else if (usagePct >= 80) {
        insights.push({
          id: `budget-warning-${budget._id}`,
          type: 'warning',
          title: `Budget Alert ⚠️`,
          message: `You have used ${usagePct}% of your ${budget.category} budget (₹${spent.toLocaleString()} / ₹${budget.amount.toLocaleString()}).`,
          category: 'Budget Alert',
          icon: 'AlertTriangle',
          priority: 2,
        });
      }
    }

    // Rule 6: Top Spending Category Insight
    const sortedCats = Object.entries(currentCatMap).sort((a, b) => b[1] - a[1]);
    if (sortedCats.length > 0 && currentExpenseTotal > 0) {
      const [topCategory, topAmount] = sortedCats[0];
      const topShare = Math.round((topAmount / currentExpenseTotal) * 100);
      if (topShare >= 35) {
        insights.push({
          id: 'top-spending-cat',
          type: 'info',
          title: `Major Expense Category 📊`,
          message: `${topCategory} accounts for ${topShare}% of your total spending this month (₹${topAmount.toLocaleString()}).`,
          category: 'Category Breakdown',
          icon: 'PieChart',
          priority: 4,
        });
      }
    }

    // Fallback if no specific triggers fired
    if (insights.length === 0) {
      insights.push({
        id: 'balanced-finances',
        type: 'success',
        title: 'Finances On Track 🌟',
        message: 'Your spending is well-balanced across all categories and staying within your designated budget limits this month.',
        category: 'Health Check',
        icon: 'CheckCircle',
        priority: 5,
      });
    }

    // Sort by priority (1 is highest)
    return insights.sort((a, b) => a.priority - b.priority);
  }
}

module.exports = InsightService;
