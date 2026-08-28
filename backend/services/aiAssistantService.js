const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');
const SavingsGoal = require('../models/SavingsGoal');

/**
 * AI Financial Assistant Service
 * Modular architecture prepared for direct LLM API integration.
 * Currently uses real deterministic financial context analysis from the user's live database.
 */
class AiAssistantService {
  /**
   * Process a natural language query from the authenticated user
   */
  static async askQuestion(userId, question) {
    const q = (question || '').toLowerCase().trim();
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

    // Fetch user context
    const [currentExpenses, prevExpenses, currentIncome, goals, budgets] = await Promise.all([
      Transaction.find({ userId, type: 'expense', date: { $gte: currentMonthStart, $lte: currentMonthEnd } }),
      Transaction.find({ userId, type: 'expense', date: { $gte: prevMonthStart, $lte: prevMonthEnd } }),
      Transaction.find({ userId, type: 'income', date: { $gte: currentMonthStart, $lte: currentMonthEnd } }),
      SavingsGoal.find({ userId, isCompleted: false }),
      Budget.find({ userId, month: now.getMonth() + 1, year: now.getFullYear() }),
    ]);

    const totalCurrentExpense = currentExpenses.reduce((sum, t) => sum + t.amount, 0);
    const totalPrevExpense = prevExpenses.reduce((sum, t) => sum + t.amount, 0);
    const totalCurrentIncome = currentIncome.reduce((sum, t) => sum + t.amount, 0);
    const currentSavings = totalCurrentIncome - totalCurrentExpense;

    // Aggregate category totals
    const catMap = {};
    currentExpenses.forEach((t) => {
      catMap[t.category] = (catMap[t.category] || 0) + t.amount;
    });
    const sortedCats = Object.entries(catMap).sort((a, b) => b[1] - a[1]);

    let answer = '';
    let category = 'General';
    let recommendations = [];

    // Query 1: Where am I spending the most?
    if (q.includes('spending the most') || q.includes('most spent') || q.includes('highest expense') || q.includes('top spend')) {
      category = 'Spending Analysis';
      if (sortedCats.length > 0) {
        const [topCat, topAmt] = sortedCats[0];
        const pct = totalCurrentExpense > 0 ? Math.round((topAmt / totalCurrentExpense) * 100) : 0;
        answer = `Based on your live transaction records for this month, your highest spending category is **${topCat}** at **₹${topAmt.toLocaleString()}**, representing **${pct}%** of your total monthly expenses (₹${totalCurrentExpense.toLocaleString()}).`;
        if (sortedCats.length > 1) {
          answer += ` Your second highest is **${sortedCats[1][0]}** at **₹${sortedCats[1][1].toLocaleString()}**.`;
        }
        recommendations = [
          `Review individual transactions in ${topCat}`,
          `Set a tighter budget for ${topCat} to curb excess spend`,
        ];
      } else {
        answer = 'You have not logged any expense transactions for the current month yet.';
      }
    }

    // Query 2: How can I save X this month?
    else if (q.includes('save') && (q.includes('how') || q.includes('can i') || q.includes('tips'))) {
      category = 'Savings Plan';
      // Extract target number if any
      const match = q.match(/(\d+[\d,]*)/);
      const targetSave = match ? parseInt(match[0].replace(/,/g, ''), 10) : 5000;

      const discretionaryCats = ['Entertainment', 'Shopping', 'Dining Out', 'Food', 'Travel', 'Other'];
      const discretionarySpend = sortedCats
        .filter(([cat]) => discretionaryCats.includes(cat))
        .reduce((sum, [, amt]) => sum + amt, 0);

      answer = `To save an extra **₹${targetSave.toLocaleString()}** this month:\n\n` +
        `• Current Income: **₹${totalCurrentIncome.toLocaleString()}**\n` +
        `• Current Expenses: **₹${totalCurrentExpense.toLocaleString()}**\n` +
        `• Current Net Savings: **₹${currentSavings.toLocaleString()}**\n\n`;

      if (discretionarySpend > 0) {
        answer += `You currently have **₹${discretionarySpend.toLocaleString()}** in flexible/discretionary categories (such as Shopping, Dining & Entertainment). Trimming just 15-25% from these areas will free up the needed amount.`;
      } else {
        answer += `Consider setting monthly category budgets and setting aside savings as soon as your income arrives at the start of the month.`;
      }

      recommendations = [
        'Cut non-essential subscriptions and impulse shopping',
        'Follow the 50/30/20 budget framework',
        'Create a dedicated Savings Goal to track progress',
      ];
    }

    // Query 3: Why did my expenses increase?
    else if (q.includes('expenses increase') || q.includes('why did my spend') || q.includes('higher than last month')) {
      category = 'Trend Analysis';
      const prevCatMap = {};
      prevExpenses.forEach((t) => {
        prevCatMap[t.category] = (prevCatMap[t.category] || 0) + t.amount;
      });

      const surges = [];
      for (const [cat, curr] of Object.entries(catMap)) {
        const prev = prevCatMap[cat] || 0;
        if (curr > prev && curr - prev >= 500) {
          surges.push({ cat, diff: curr - prev, curr, prev });
        }
      }
      surges.sort((a, b) => b.diff - a.diff);

      if (totalPrevExpense === 0) {
        answer = `We don't have enough transactions from last month to perform a full month-over-month comparison yet. Your total expenses this month are **₹${totalCurrentExpense.toLocaleString()}**.`;
      } else if (totalCurrentExpense > totalPrevExpense) {
        const totalDiff = totalCurrentExpense - totalPrevExpense;
        const totalPct = Math.round((totalDiff / totalPrevExpense) * 100);
        answer = `Your total spending increased by **₹${totalDiff.toLocaleString()}** (**+${totalPct}%**) compared to last month.\n\nKey drivers of this increase:\n`;
        surges.slice(0, 3).forEach((s) => {
          answer += `• **${s.cat}**: Increased by ₹${s.diff.toLocaleString()} (₹${s.prev.toLocaleString()} → ₹${s.curr.toLocaleString()})\n`;
        });
      } else {
        answer = `Actually, your total expenses this month (₹${totalCurrentExpense.toLocaleString()}) are lower or comparable to last month (₹${totalPrevExpense.toLocaleString()}). You are doing great!`;
      }

      recommendations = [
        'Check recent transactions for one-off or annual payments',
        'Establish budget thresholds with automated warnings',
      ];
    }

    // Query 4: Can I afford X item/amount?
    else if (q.includes('afford') || q.includes('buy') || q.includes('purchase')) {
      category = 'Affordability Assessment';
      const match = q.match(/(\d+[\d,]*)/);
      const itemCost = match ? parseInt(match[0].replace(/,/g, ''), 10) : 40000;

      // Estimate monthly average savings
      const monthlyDisposable = Math.max(0, currentSavings);

      if (monthlyDisposable >= itemCost) {
        answer = `**Yes!** Based on your current monthly surplus of **₹${monthlyDisposable.toLocaleString()}**, you can comfortably afford this **₹${itemCost.toLocaleString()}** purchase from this month's savings without dipping into emergency funds.`;
      } else if (monthlyDisposable > 0) {
        const monthsNeeded = Math.ceil(itemCost / monthlyDisposable);
        answer = `Purchasing this **₹${itemCost.toLocaleString()}** item right now would consume your entire current monthly savings buffer (₹${monthlyDisposable.toLocaleString()}).\n\n` +
          `💡 Recommendation: At your current savings rate of ₹${monthlyDisposable.toLocaleString()}/month, you can easily save up and buy it guilt-free in **${monthsNeeded} months**.`;
      } else {
        answer = `⚠️ With your current monthly expenses matching or exceeding income, buying a **₹${itemCost.toLocaleString()}** item would create financial strain. Consider reducing expenses first or creating a dedicated Savings Goal.`;
      }

      recommendations = [
        `Create a Savings Goal for ₹${itemCost.toLocaleString()}`,
        'Wait 48 hours to prevent impulse purchasing',
      ];
    }

    // Query 5: What category should I reduce?
    else if (q.includes('reduce') || q.includes('cut back') || q.includes('trim') || q.includes('which category')) {
      category = 'Budget Optimization';
      if (sortedCats.length > 0) {
        const topCats = sortedCats.slice(0, 2);
        answer = `Based on your live breakdown, the most impactful categories to optimize are:\n\n`;
        topCats.forEach(([cat, amt]) => {
          const pct = totalCurrentExpense > 0 ? Math.round((amt / totalCurrentExpense) * 100) : 0;
          answer += `• **${cat}**: ₹${amt.toLocaleString()} (${pct}% of total spending)\n`;
        });
        answer += `\nTrimming just 10-15% across these categories would save you approximately **₹${Math.round((topCats.reduce((s, [, a]) => s + a, 0) * 0.12)).toLocaleString()}** every month.`;
      } else {
        answer = 'No expense data available for this month yet.';
      }
      recommendations = [
        'Set monthly category limits in the Budgets tab',
        'Look for recurring subscriptions you no longer use',
      ];
    }

    // Default financial summary response
    else {
      category = 'Financial Overview';
      answer = `Here is your current financial snapshot:\n\n` +
        `• **Total Monthly Income**: ₹${totalCurrentIncome.toLocaleString()}\n` +
        `• **Total Monthly Expenses**: ₹${totalCurrentExpense.toLocaleString()}\n` +
        `• **Net Monthly Savings**: ₹${currentSavings.toLocaleString()} (${totalCurrentIncome > 0 ? Math.round((currentSavings / totalCurrentIncome) * 100) : 0}% savings rate)\n` +
        `• **Active Budgets**: ${budgets.length}\n` +
        `• **Active Savings Goals**: ${goals.length}\n\n` +
        `You can ask me specific questions like:\n` +
        `• "Where am I spending the most?"\n` +
        `• "How can I save ₹5,000 this month?"\n` +
        `• "Why did my expenses increase?"\n` +
        `• "Can I afford a ₹40,000 laptop?"\n` +
        `• "What category should I reduce?"`;
      recommendations = [
        'Explore the Analytics page for visual charts',
        'Check Smart Insights for automated anomaly alerts',
      ];
    }

    return {
      query: question,
      category,
      answer,
      recommendations,
      timestamp: new Date().toISOString(),
      metadata: {
        analyzedTransactionsCount: currentExpenses.length,
        currentIncome: totalCurrentIncome,
        currentExpense: totalCurrentExpense,
      },
    };
  }
}

module.exports = AiAssistantService;
