const InsightService = require('../services/insightService');

// @desc    Get smart insights generated from authenticated user's actual data
// @route   GET /api/insights
// @access  Private
const getInsights = async (req, res, next) => {
  try {
    const insights = await InsightService.generateInsights(req.user._id);

    res.status(200).json({
      success: true,
      count: insights.length,
      insights,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getInsights,
};
