import Budget from '../models/Budget.js';
import Transaction from '../models/Transaction.js';
import { getMonthBounds } from '../utils/dateRange.js';

export async function getBudgets(req, res) {
  const now = new Date();
  const month = Number(req.query.month) || now.getMonth() + 1;
  const year = Number(req.query.year) || now.getFullYear();

  const { start, end } = getMonthBounds(month, year);

  const [budgets, spentAgg] = await Promise.all([
    Budget.find({ user: req.user._id, month, year }).sort({ category: 1 }).lean(),
    Transaction.aggregate([
      {
        $match: {
          user: req.user._id,
          type: 'expense',
          date: { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: '$category',
          spent: { $sum: '$amount' },
        },
      },
    ]),
  ]);

  const spentMap = new Map(spentAgg.map((item) => [item._id, item.spent]));

  const enriched = budgets.map((b) => ({
    ...b,
    spent: spentMap.get(b.category) || 0,
  }));

  const totalBudget = enriched.reduce((sum, b) => sum + b.amount, 0);
  const totalSpent = enriched.reduce((sum, b) => sum + b.spent, 0);

  res.json({
    budgets: enriched,
    summary: {
      totalBudget,
      totalSpent,
      remaining: totalBudget - totalSpent,
    },
  });
}

export async function createBudget(req, res) {
  const { category, amount, month, year } = req.body;

  const existing = await Budget.findOne({
    user: req.user._id,
    category,
    month: Number(month),
    year: Number(year),
  });

  if (existing) {
    return res.status(409).json({
      message: `A budget for ${category} already exists for this month. Edit it instead.`,
    });
  }

  const budget = await Budget.create({
    user: req.user._id,
    category,
    amount: Number(amount),
    month: Number(month),
    year: Number(year),
  });

  res.status(201).json({ budget });
}

export async function updateBudget(req, res) {
  const { id } = req.params;
  const { amount } = req.body;

  const budget = await Budget.findOne({ _id: id, user: req.user._id });
  if (!budget) {
    return res.status(404).json({ message: 'Budget not found.' });
  }

  if (amount !== undefined) {
    budget.amount = Number(amount);
  }
  await budget.save();

  res.json({ budget });
}

export async function deleteBudget(req, res) {
  const { id } = req.params;
  const deleted = await Budget.findOneAndDelete({ _id: id, user: req.user._id });
  if (!deleted) {
    return res.status(404).json({ message: 'Budget not found.' });
  }

  res.json({ message: 'Budget deleted successfully.' });
}
