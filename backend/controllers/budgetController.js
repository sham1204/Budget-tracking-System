const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');

// @desc    Get all budgets with calculated spent and status for a given month/year
// @route   GET /api/budgets
// @access  Private
const getBudgets = async (req, res, next) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month, 10) || now.getMonth() + 1; // 1-12
    const year = parseInt(req.query.year, 10) || now.getFullYear();

    // 1. Fetch user's budgets for this month/year
    const budgets = await Budget.find({
      userId: req.user._id,
      month,
      year,
    }).sort({ category: 1 });

    // 2. Fetch all expenses for this month/year
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59, 999);

    const expenses = await Transaction.aggregate([
      {
        $match: {
          userId: req.user._id,
          type: 'expense',
          date: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: '$category',
          totalSpent: { $sum: '$amount' },
        },
      },
    ]);

    const expenseMap = {};
    expenses.forEach((item) => {
      expenseMap[item._id] = item.totalSpent;
    });

    // 3. Compute budget progress
    let totalBudgetAmount = 0;
    let totalBudgetSpent = 0;

    const enrichedBudgets = budgets.map((b) => {
      const spent = expenseMap[b.category] || 0;
      const remaining = Math.max(0, b.amount - spent);
      const usagePercentage = b.amount > 0 ? Math.round((spent / b.amount) * 100) : 0;

      let status = 'normal'; // < 80%
      let warningMessage = null;

      if (usagePercentage >= 100) {
        status = 'exceeded';
        warningMessage = `🚨 Your ${b.category} budget has been exceeded by ${
          spent - b.amount > 0 ? `₹${(spent - b.amount).toLocaleString()}` : '100%'
        }.`;
      } else if (usagePercentage >= 80) {
        status = 'warning';
        warningMessage = `⚠️ You are approaching your ${b.category} budget (${usagePercentage}% used).`;
      }

      totalBudgetAmount += b.amount;
      totalBudgetSpent += spent;

      return {
        _id: b._id,
        category: b.category,
        amount: b.amount,
        spent,
        remaining,
        usagePercentage,
        status,
        warningMessage,
        month: b.month,
        year: b.year,
        createdAt: b.createdAt,
      };
    });

    const totalRemaining = Math.max(0, totalBudgetAmount - totalBudgetSpent);
    const overallUsagePercentage =
      totalBudgetAmount > 0 ? Math.round((totalBudgetSpent / totalBudgetAmount) * 100) : 0;

    res.status(200).json({
      success: true,
      month,
      year,
      summary: {
        totalBudget: totalBudgetAmount,
        totalSpent: totalBudgetSpent,
        totalRemaining,
        overallUsagePercentage,
      },
      budgets: enrichedBudgets,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new budget
// @route   POST /api/budgets
// @access  Private
const createBudget = async (req, res, next) => {
  try {
    const { category, amount, month, year } = req.body;

    if (!category || !amount) {
      return res.status(400).json({
        success: false,
        message: 'Please provide category and budget amount',
      });
    }

    const now = new Date();
    const targetMonth = month ? parseInt(month, 10) : now.getMonth() + 1;
    const targetYear = year ? parseInt(year, 10) : now.getFullYear();

    // Check if budget for this category & month already exists
    const existing = await Budget.findOne({
      userId: req.user._id,
      category: category.trim(),
      month: targetMonth,
      year: targetYear,
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: `A budget for ${category} already exists in ${targetMonth}/${targetYear}. You can edit the existing budget instead.`,
      });
    }

    const budget = await Budget.create({
      userId: req.user._id,
      category: category.trim(),
      amount: Number(amount),
      month: targetMonth,
      year: targetYear,
    });

    res.status(201).json({
      success: true,
      message: 'Budget created successfully',
      budget,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update budget
// @route   PUT /api/budgets/:id
// @access  Private
const updateBudget = async (req, res, next) => {
  try {
    const { category, amount, month, year } = req.body;

    let budget = await Budget.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found or unauthorized',
      });
    }

    if (category) budget.category = category.trim();
    if (amount !== undefined) budget.amount = Number(amount);
    if (month) budget.month = parseInt(month, 10);
    if (year) budget.year = parseInt(year, 10);

    await budget.save();

    res.status(200).json({
      success: true,
      message: 'Budget updated successfully',
      budget,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete budget
// @route   DELETE /api/budgets/:id
// @access  Private
const deleteBudget = async (req, res, next) => {
  try {
    const budget = await Budget.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found or unauthorized',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Budget deleted successfully',
      id: req.params.id,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
};
