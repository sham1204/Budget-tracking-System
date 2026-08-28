const SavingsGoal = require('../models/SavingsGoal');

// Helper to calculate months difference
const getMonthsRemaining = (targetDate) => {
  const now = new Date();
  const target = new Date(targetDate);
  const diffMonths =
    (target.getFullYear() - now.getFullYear()) * 12 +
    (target.getMonth() - now.getMonth());
  return Math.max(1, diffMonths);
};

// @desc    Get all savings goals with calculated progress and required monthly savings
// @route   GET /api/goals
// @access  Private
const getGoals = async (req, res, next) => {
  try {
    const goals = await SavingsGoal.find({ userId: req.user._id }).sort({
      targetDate: 1,
    });

    const enrichedGoals = goals.map((goal) => {
      const remainingAmount = Math.max(0, goal.targetAmount - goal.currentAmount);
      const progressPercentage =
        goal.targetAmount > 0
          ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100))
          : 0;

      const monthsRemaining = getMonthsRemaining(goal.targetDate);
      const monthlyRequiredSaving =
        remainingAmount > 0 ? Math.ceil(remainingAmount / monthsRemaining) : 0;

      const targetDateFormatted = new Date(goal.targetDate).toLocaleDateString(
        'en-US',
        { month: 'long', year: 'numeric' }
      );

      let savingAdvice = '';
      if (progressPercentage >= 100) {
        savingAdvice = '🎉 Goal Achieved! Congratulations on reaching your target!';
      } else {
        savingAdvice = `You need to save ₹${monthlyRequiredSaving.toLocaleString()}/month to reach your goal by ${targetDateFormatted}.`;
      }

      return {
        _id: goal._id,
        title: goal.title,
        targetAmount: goal.targetAmount,
        currentAmount: goal.currentAmount,
        remainingAmount,
        progressPercentage,
        targetDate: goal.targetDate,
        targetDateFormatted,
        category: goal.category,
        notes: goal.notes,
        isCompleted: goal.isCompleted || progressPercentage >= 100,
        monthsRemaining,
        monthlyRequiredSaving,
        savingAdvice,
        createdAt: goal.createdAt,
      };
    });

    // Summary calculations
    const totalTarget = goals.reduce((sum, g) => sum + g.targetAmount, 0);
    const totalSaved = goals.reduce((sum, g) => sum + g.currentAmount, 0);
    const totalRemaining = Math.max(0, totalTarget - totalSaved);
    const overallProgress =
      totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0;

    res.status(200).json({
      success: true,
      summary: {
        totalGoals: goals.length,
        totalTarget,
        totalSaved,
        totalRemaining,
        overallProgress,
      },
      goals: enrichedGoals,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new savings goal
// @route   POST /api/goals
// @access  Private
const createGoal = async (req, res, next) => {
  try {
    const { title, targetAmount, currentAmount = 0, targetDate, category, notes } = req.body;

    if (!title || !targetAmount || !targetDate) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, target amount, and target date',
      });
    }

    const goal = await SavingsGoal.create({
      userId: req.user._id,
      title: title.trim(),
      targetAmount: Number(targetAmount),
      currentAmount: Number(currentAmount) || 0,
      targetDate: new Date(targetDate),
      category: category ? category.trim() : 'General',
      notes: notes ? notes.trim() : '',
      isCompleted: Number(currentAmount) >= Number(targetAmount),
    });

    res.status(201).json({
      success: true,
      message: 'Savings goal created successfully',
      goal,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update savings goal
// @route   PUT /api/goals/:id
// @access  Private
const updateGoal = async (req, res, next) => {
  try {
    const { title, targetAmount, currentAmount, targetDate, category, notes, isCompleted } = req.body;

    let goal = await SavingsGoal.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found or unauthorized',
      });
    }

    if (title) goal.title = title.trim();
    if (targetAmount !== undefined) goal.targetAmount = Number(targetAmount);
    if (currentAmount !== undefined) goal.currentAmount = Number(currentAmount);
    if (targetDate) goal.targetDate = new Date(targetDate);
    if (category) goal.category = category.trim();
    if (notes !== undefined) goal.notes = notes.trim();
    if (isCompleted !== undefined) goal.isCompleted = isCompleted;

    if (goal.currentAmount >= goal.targetAmount) {
      goal.isCompleted = true;
    }

    await goal.save();

    res.status(200).json({
      success: true,
      message: 'Savings goal updated successfully',
      goal,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add money (deposit) to savings goal
// @route   POST /api/goals/:id/deposit
// @access  Private
const depositToGoal = async (req, res, next) => {
  try {
    const { amount } = req.body;
    const depositAmount = Number(amount);

    if (!depositAmount || depositAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid positive deposit amount',
      });
    }

    const goal = await SavingsGoal.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found or unauthorized',
      });
    }

    goal.currentAmount += depositAmount;
    if (goal.currentAmount >= goal.targetAmount) {
      goal.isCompleted = true;
    }

    await goal.save();

    res.status(200).json({
      success: true,
      message: `Successfully added ₹${depositAmount.toLocaleString()} to ${goal.title}!`,
      goal,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete savings goal
// @route   DELETE /api/goals/:id
// @access  Private
const deleteGoal = async (req, res, next) => {
  try {
    const goal = await SavingsGoal.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found or unauthorized',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Savings goal deleted successfully',
      id: req.params.id,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getGoals,
  createGoal,
  updateGoal,
  depositToGoal,
  deleteGoal,
};
