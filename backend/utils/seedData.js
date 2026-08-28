const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');
const SavingsGoal = require('../models/SavingsGoal');
const { connectDB } = require('../config/db');

const seedDemoData = async () => {
  try {
    console.log('🌱 Starting SpendWise Demo Account Seeder...');
    await connectDB();

    const demoEmail = 'demo@spendwise.com';
    // Remove existing demo user data if exists
    const existingDemo = await User.findOne({ email: demoEmail });
    if (existingDemo) {
      console.log('🧹 Purging previous demo user data...');
      await Promise.all([
        Transaction.deleteMany({ userId: existingDemo._id }),
        Budget.deleteMany({ userId: existingDemo._id }),
        SavingsGoal.deleteMany({ userId: existingDemo._id }),
        User.deleteOne({ _id: existingDemo._id }),
      ]);
    }

    // 1. Create Demo User
    console.log('👤 Creating Demo User account...');
    const demoUser = await User.create({
      name: 'Sham S (Demo)',
      email: demoEmail,
      password: 'Demo@12345',
      age: 24,
      gender: 'Male',
      occupation: 'Software Engineer',
      city: 'Salem',
      monthlyIncome: 65000,
      currency: 'INR',
      isVerified: true,
      preferences: {
        theme: 'dark',
        dateFormat: 'DD/MM/YYYY',
        defaultPaymentMethod: 'UPI',
      },
    });

    const userId = demoUser._id;
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth(); // 0-indexed

    // 2. Create Active Budgets for current month
    console.log('📊 Seeding monthly budgets...');
    await Budget.create([
      { userId, category: 'Food', amount: 8000, month: currentMonth + 1, year: currentYear },
      { userId, category: 'Transport', amount: 3500, month: currentMonth + 1, year: currentYear },
      { userId, category: 'Shopping', amount: 5000, month: currentMonth + 1, year: currentYear },
      { userId, category: 'Entertainment', amount: 3000, month: currentMonth + 1, year: currentYear },
      { userId, category: 'Bills', amount: 4500, month: currentMonth + 1, year: currentYear },
      { userId, category: 'Healthcare', amount: 2000, month: currentMonth + 1, year: currentYear },
      { userId, category: 'Rent', amount: 15000, month: currentMonth + 1, year: currentYear },
    ]);

    // 3. Create Savings Goals
    console.log('🎯 Seeding savings goals...');
    const laptopTargetDate = new Date(currentYear, currentMonth + 5, 15);
    const emergencyFundDate = new Date(currentYear + 1, 5, 30);
    const vacationDate = new Date(currentYear, currentMonth + 8, 10);

    await SavingsGoal.create([
      {
        userId,
        title: 'New MacBook Pro',
        targetAmount: 120000,
        currentAmount: 75000,
        targetDate: laptopTargetDate,
        category: 'Gadgets',
        notes: 'M3 Pro for dev work and video editing',
        isCompleted: false,
      },
      {
        userId,
        title: 'Emergency Reserve Fund',
        targetAmount: 200000,
        currentAmount: 140000,
        targetDate: emergencyFundDate,
        category: 'Emergency',
        notes: '6 months of fixed living expenses',
        isCompleted: false,
      },
      {
        userId,
        title: 'Goa Summer Vacation',
        targetAmount: 35000,
        currentAmount: 35000,
        targetDate: vacationDate,
        category: 'Travel',
        notes: 'Flight tickets and resort stay booked',
        isCompleted: true,
      },
    ]);

    // 4. Generate Realistic 6-Month Transaction History
    console.log('💳 Generating realistic multi-month transactions...');
    const transactions = [];

    // Helper to add days
    const getDateInMonth = (monthOffset, day) => {
      const d = new Date(currentYear, currentMonth - monthOffset, day);
      return d;
    };

    // Past 6 months (0 = current month, 1 = last month, etc.)
    for (let m = 0; m < 6; m++) {
      // Regular Salary on 1st of every month
      transactions.push({
        userId,
        type: 'income',
        amount: 65000,
        category: 'Salary',
        description: `Monthly Tech Salary - ${new Date(currentYear, currentMonth - m, 1).toLocaleString('default', { month: 'short' })}`,
        date: getDateInMonth(m, 1),
        paymentMethod: 'Bank Transfer',
      });

      // Freelance Income on some months
      if (m % 2 === 0) {
        transactions.push({
          userId,
          type: 'income',
          amount: 15000,
          category: 'Freelance',
          description: 'UI/UX Consulting Project',
          date: getDateInMonth(m, 14),
          paymentMethod: 'UPI',
        });
      }

      // Rent payment on 2nd
      transactions.push({
        userId,
        type: 'expense',
        amount: 15000,
        category: 'Rent',
        description: 'Apartment Monthly Rent',
        date: getDateInMonth(m, 2),
        paymentMethod: 'Bank Transfer',
      });

      // Electricity & Internet on 5th
      transactions.push({
        userId,
        type: 'expense',
        amount: 2800,
        category: 'Bills',
        description: 'Fiber Internet & Power Bill',
        date: getDateInMonth(m, 5),
        paymentMethod: 'UPI',
      });

      // Groceries & Food across the month
      transactions.push({
        userId,
        type: 'expense',
        amount: m === 0 ? 3200 : 2500,
        category: 'Food',
        description: 'Supermarket Groceries & Essentials',
        date: getDateInMonth(m, 4),
        paymentMethod: 'UPI',
      });

      transactions.push({
        userId,
        type: 'expense',
        amount: m === 0 ? 2100 : 1800,
        category: 'Food',
        description: 'Weekend Dining & Swiggy Order',
        date: getDateInMonth(m, 12),
        paymentMethod: 'UPI',
      });

      transactions.push({
        userId,
        type: 'expense',
        amount: m === 0 ? 1900 : 1600,
        category: 'Food',
        description: 'Weekly Fresh Produce & Milk',
        date: getDateInMonth(m, 18),
        paymentMethod: 'UPI',
      });

      // Transport / Fuel
      transactions.push({
        userId,
        type: 'expense',
        amount: 1800,
        category: 'Transport',
        description: 'Vehicle Petrol & Metro Card Recharge',
        date: getDateInMonth(m, 8),
        paymentMethod: 'UPI',
      });

      transactions.push({
        userId,
        type: 'expense',
        amount: 950,
        category: 'Transport',
        description: 'Cab fare for client meet',
        date: getDateInMonth(m, 21),
        paymentMethod: 'UPI',
      });

      // Entertainment / Subscriptions
      transactions.push({
        userId,
        type: 'expense',
        amount: 1199,
        category: 'Entertainment',
        description: 'Netflix & Spotify Premium',
        date: getDateInMonth(m, 10),
        paymentMethod: 'Credit Card',
      });

      // Shopping
      transactions.push({
        userId,
        type: 'expense',
        amount: m === 0 ? 4500 : 2200,
        category: 'Shopping',
        description: 'Clothing & Workspace Accessories',
        date: getDateInMonth(m, 15),
        paymentMethod: 'Credit Card',
      });

      // Healthcare
      if (m === 1 || m === 3) {
        transactions.push({
          userId,
          type: 'expense',
          amount: 1500,
          category: 'Healthcare',
          description: 'Routine Health Checkup & Vitamins',
          date: getDateInMonth(m, 22),
          paymentMethod: 'Debit Card',
        });
      }
    }

    await Transaction.insertMany(transactions);
    console.log(`✅ Seeded ${transactions.length} realistic historical transactions successfully!`);
    console.log(`🎉 Demo account ready: ${demoEmail} / Demo@12345`);

    return { success: true, userId: demoUser._id };
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    throw error;
  }
};

// If run directly via node seedData.js
if (require.main === module) {
  seedDemoData()
    .then(() => {
      console.log('Seeder completed successfully. Exiting.');
      process.exit(0);
    })
    .catch(() => {
      process.exit(1);
    });
}

module.exports = { seedDemoData };
