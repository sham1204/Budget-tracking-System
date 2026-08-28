const express = require('express');
const { body } = require('express-validator');
const {
  getGoals,
  createGoal,
  updateGoal,
  depositToGoal,
  deleteGoal,
} = require('../controllers/goalController');
const { protect } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');

const router = express.Router();

router.use(protect); // All savings goal routes protected

const goalValidation = [
  body('title').trim().notEmpty().withMessage('Goal title is required'),
  body('targetAmount')
    .isFloat({ min: 1 })
    .withMessage('Target amount must be at least 1'),
  body('targetDate').notEmpty().withMessage('Target date is required'),
  validate,
];

router.route('/')
  .get(getGoals)
  .post(goalValidation, createGoal);

router.route('/:id')
  .put(updateGoal)
  .delete(deleteGoal);

router.post('/:id/deposit', depositToGoal);

module.exports = router;
