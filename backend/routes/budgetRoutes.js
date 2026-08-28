const express = require('express');
const { body } = require('express-validator');
const {
  getBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
} = require('../controllers/budgetController');
const { protect } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');

const router = express.Router();

router.use(protect); // All budget routes protected

const budgetValidation = [
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('amount')
    .isFloat({ min: 1 })
    .withMessage('Budget amount must be at least 1'),
  validate,
];

router.route('/')
  .get(getBudgets)
  .post(budgetValidation, createBudget);

router.route('/:id')
  .put(updateBudget)
  .delete(deleteBudget);

module.exports = router;
