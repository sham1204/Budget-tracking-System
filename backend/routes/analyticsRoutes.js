const express = require('express');
const {
  getDashboardSummary,
  getMonthlyTrends,
  getCategoryBreakdown,
  getMonthComparison,
} = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect); // All analytics routes protected

router.get('/summary', getDashboardSummary);
router.get('/monthly', getMonthlyTrends);
router.get('/categories', getCategoryBreakdown);
router.get('/month-comparison', getMonthComparison);

module.exports = router;
