import Transaction from '../models/Transaction.js';
import Budget from '../models/Budget.js';
import SavingsGoal from '../models/SavingsGoal.js';

function makeDate(monthsAgo, day) {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - monthsAgo);
  const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, lastDay));
  d.setHours(12, 0, 0, 0);
  return d;
}

function futureDate(monthsAhead, day = 15) {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + monthsAhead);
  d.setDate(day);
  d.setHours(12, 0, 0, 0);
  return d;
}

export async function seedSampleDataForUser(userId) {
  const transactions = [];

  // 6 months of realistic INR-friendly personal finance data
  for (let m = 5; m >= 0; m -= 1) {
    transactions.push(
      {
        user: userId,
        type: 'income',
        title: 'Monthly Salary Credit',
        amount: 95000,
        category: 'Salary',
        date: makeDate(m, 1),
        paymentMethod: 'Bank Transfer',
        description: 'Primary monthly paycheck',
      },
      {
        user: userId,
        type: 'income',
        title: m % 2 === 0 ? 'UI/UX Freelance Retainer' : 'Consulting Project',
        amount: m % 2 === 0 ? 22000 : 14500,
        category: 'Freelancing',
        date: makeDate(m, 12),
        paymentMethod: 'Bank Transfer',
        description: 'Client design sprint invoice',
      },
      {
        user: userId,
        type: 'expense',
        title: 'Apartment Rent & Maintenance',
        amount: 24000,
        category: 'Bills',
        date: makeDate(m, 3),
        paymentMethod: 'Net Banking',
        description: 'Monthly housing rent and society dues',
      },
      {
        user: userId,
        type: 'expense',
        title: 'Electricity, Fiber & Utilities',
        amount: 3800 + m * 120,
        category: 'Bills',
        date: makeDate(m, 7),
        paymentMethod: 'UPI',
        description: 'Power, broadband, and mobile postpaid',
      },
      {
        user: userId,
        type: 'expense',
        title: 'Supermarket & Fresh Groceries',
        amount: 8200 + (m % 3) * 650,
        category: 'Food',
        date: makeDate(m, 9),
        paymentMethod: 'UPI',
        description: 'Weekly groceries and household staples',
      },
      {
        user: userId,
        type: 'expense',
        title: 'Dining & Coffee',
        amount: 3400 + (m % 2) * 700,
        category: 'Food',
        date: makeDate(m, 18),
        paymentMethod: 'Credit Card',
        description: 'Weekend dinners and cafes',
      },
      {
        user: userId,
        type: 'expense',
        title: 'Metro, Fuel & Cab Commute',
        amount: 4100 + (m % 3) * 450,
        category: 'Travel',
        date: makeDate(m, 14),
        paymentMethod: 'UPI',
        description: 'Daily commute and weekend rides',
      },
      {
        user: userId,
        type: 'expense',
        title: m === 0 ? 'Winter Wardrobe & Shoes' : 'Home & Lifestyle Essentials',
        amount: 5200 + (m % 2) * 1800,
        category: 'Shopping',
        date: makeDate(m, 16),
        paymentMethod: 'Credit Card',
        description: 'Online retail and apparel',
      },
      {
        user: userId,
        type: 'expense',
        title: 'Pharmacy & Preventive Checkup',
        amount: 1650 + (m === 2 ? 2200 : 0),
        category: 'Healthcare',
        date: makeDate(m, 20),
        paymentMethod: 'Debit Card',
        description: 'Medical supplies and wellness',
      },
      {
        user: userId,
        type: 'expense',
        title: 'Streaming & Weekend Movies',
        amount: 1499,
        category: 'Entertainment',
        date: makeDate(m, 22),
        paymentMethod: 'Credit Card',
        description: 'OTT subscriptions and cinema',
      }
    );
  }

  await Transaction.insertMany(transactions);

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const budgetTemplates = [
    { category: 'Food', amount: 14000 },
    { category: 'Bills', amount: 28000 },
    { category: 'Shopping', amount: 8000 },
    { category: 'Travel', amount: 6000 },
    { category: 'Healthcare', amount: 4000 },
    { category: 'Entertainment', amount: 3000 },
  ];

  for (const tpl of budgetTemplates) {
    await Budget.findOneAndUpdate(
      { user: userId, category: tpl.category, month: currentMonth, year: currentYear },
      { $setOnInsert: { amount: tpl.amount } },
      { upsert: true, new: true }
    );
  }

  const existingGoalsCount = await SavingsGoal.countDocuments({ user: userId });
  if (existingGoalsCount === 0) {
    await SavingsGoal.insertMany([
      {
        user: userId,
        name: 'Emergency Fund (6 Months)',
        category: 'Emergency Fund',
        targetAmount: 300000,
        currentAmount: 215000,
        targetDate: futureDate(6, 15),
        notes: 'Liquid reserve in high-yield savings account',
      },
      {
        user: userId,
        name: 'New Laptop Upgrade',
        category: 'New Laptop',
        targetAmount: 145000,
        currentAmount: 98000,
        targetDate: futureDate(3, 1),
        notes: 'Workstation upgrade for freelance projects',
      },
      {
        user: userId,
        name: 'Autumn Japan Trip',
        category: 'Travel',
        targetAmount: 220000,
        currentAmount: 84000,
        targetDate: futureDate(9, 10),
        notes: 'Flights, rail pass, and stays',
      },
      {
        user: userId,
        name: 'Home Down Payment',
        category: 'Home Purchase',
        targetAmount: 1500000,
        currentAmount: 480000,
        targetDate: futureDate(24, 1),
        notes: 'Long-term housing corpus',
      },
    ]);
  }
}
