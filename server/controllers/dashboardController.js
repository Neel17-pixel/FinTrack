import Transaction from '../models/Transaction.js';
import Budget from '../models/Budget.js';
import SavingsGoal from '../models/SavingsGoal.js';
import { getMonthBounds } from '../utils/dateRange.js';

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export async function getDashboardSummary(req, res) {
  const now = new Date();
  const month = Number(req.query.month) || now.getMonth() + 1;
  const year = Number(req.query.year) || now.getFullYear();

  const { start: monthStart, end: monthEnd } = getMonthBounds(month, year);

  // 6-month window ending in selected month/year
  const windowStartDate = new Date(Date.UTC(year, month - 6, 1, 0, 0, 0, 0));

  const [
    allTimeAgg,
    monthlyAgg,
    trendAgg,
    expenseBreakdownAgg,
    recentTransactions,
    budgets,
    goals,
    totalTxCount,
    totalBudgetCount,
  ] = await Promise.all([
    Transaction.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: '$type', total: { $sum: '$amount' } } },
    ]),
    Transaction.aggregate([
      {
        $match: {
          user: req.user._id,
          date: { $gte: monthStart, $lte: monthEnd },
        },
      },
      { $group: { _id: '$type', total: { $sum: '$amount' } } },
    ]),
    Transaction.aggregate([
      {
        $match: {
          user: req.user._id,
          date: { $gte: windowStartDate, $lte: monthEnd },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            type: '$type',
          },
          total: { $sum: '$amount' },
        },
      },
    ]),
    Transaction.aggregate([
      {
        $match: {
          user: req.user._id,
          type: 'expense',
          date: { $gte: monthStart, $lte: monthEnd },
        },
      },
      { $group: { _id: '$category', amount: { $sum: '$amount' } } },
      { $sort: { amount: -1 } },
    ]),
    Transaction.find({ user: req.user._id })
      .sort({ date: -1, createdAt: -1 })
      .limit(6)
      .lean(),
    Budget.find({ user: req.user._id, month, year }).sort({ category: 1 }).lean(),
    SavingsGoal.find({ user: req.user._id }).sort({ targetDate: 1 }).lean(),
    Transaction.countDocuments({ user: req.user._id }),
    Budget.countDocuments({ user: req.user._id }),
  ]);

  const allTimeMap = new Map(allTimeAgg.map((i) => [i._id, i.total]));
  const totalBalance = (allTimeMap.get('income') || 0) - (allTimeMap.get('expense') || 0);

  const monthMap = new Map(monthlyAgg.map((i) => [i._id, i.total]));
  const monthlyIncome = monthMap.get('income') || 0;
  const monthlyExpenses = monthMap.get('expense') || 0;
  const monthlyNetSavings = monthlyIncome - monthlyExpenses;

  const totalGoalSavings = goals.reduce((sum, g) => sum + (g.currentAmount || 0), 0);

  // Build continuous 6-month trend series
  const trendLookup = new Map();
  for (const row of trendAgg) {
    const key = `${row._id.year}-${row._id.month}-${row._id.type}`;
    trendLookup.set(key, row.total);
  }

  const incomeVsExpense = [];
  for (let offset = 5; offset >= 0; offset -= 1) {
    const d = new Date(Date.UTC(year, month - 1 - offset, 1));
    const y = d.getUTCFullYear();
    const m = d.getUTCMonth() + 1;
    incomeVsExpense.push({
      label: `${SHORT_MONTHS[m - 1]} ${String(y).slice(-2)}`,
      month: m,
      year: y,
      income: trendLookup.get(`${y}-${m}-income`) || 0,
      expense: trendLookup.get(`${y}-${m}-expense`) || 0,
    });
  }

  const expenseBreakdown = expenseBreakdownAgg.map((item) => ({
    category: item._id,
    amount: item.amount,
  }));

  const spentMap = new Map(expenseBreakdown.map((item) => [item.category, item.amount]));
  const budgetProgress = budgets.map((b) => ({
    ...b,
    spent: spentMap.get(b.category) || 0,
  }));

  res.json({
    cards: {
      totalBalance,
      monthlyIncome,
      monthlyExpenses,
      totalSavings: totalGoalSavings,
      monthlyNetSavings,
    },
    incomeVsExpense,
    expenseBreakdown,
    recentTransactions,
    budgetProgress,
    goalsProgress: goals,
    hasAnyData: totalTxCount > 0 || totalBudgetCount > 0 || goals.length > 0,
  });
}

export async function getAlerts(req, res) {
  const now = new Date();
  const month = Number(req.query.month) || now.getMonth() + 1;
  const year = Number(req.query.year) || now.getFullYear();
  const { start, end } = getMonthBounds(month, year);

  const [budgets, spentAgg, goals] = await Promise.all([
    Budget.find({ user: req.user._id, month, year }).lean(),
    Transaction.aggregate([
      {
        $match: {
          user: req.user._id,
          type: 'expense',
          date: { $gte: start, $lte: end },
        },
      },
      { $group: { _id: '$category', spent: { $sum: '$amount' } } },
    ]),
    SavingsGoal.find({ user: req.user._id }).lean(),
  ]);

  const spentMap = new Map(spentAgg.map((item) => [item._id, item.spent]));
  const alerts = [];

  for (const b of budgets) {
    const spent = spentMap.get(b.category) || 0;
    const pct = b.amount > 0 ? (spent / b.amount) * 100 : 0;

    if (pct >= 100) {
      alerts.push({
        type: 'budget',
        severity: 'danger',
        title: `${b.category} budget exceeded`,
        message: `Spent ${Math.round(pct)}% of your monthly limit`,
        amount: spent - b.amount,
      });
    } else if (pct >= 80) {
      alerts.push({
        type: 'budget',
        severity: 'warning',
        title: `${b.category} budget near limit`,
        message: `Used ${Math.round(pct)}% of monthly budget`,
        amount: b.amount - spent,
      });
    }
  }

  const twoWeeksMs = 14 * 24 * 60 * 60 * 1000;
  for (const g of goals) {
    if (g.currentAmount >= g.targetAmount) continue;
    const diff = new Date(g.targetDate) - now;
    if (diff >= 0 && diff <= twoWeeksMs) {
      const days = Math.ceil(diff / (24 * 60 * 60 * 1000));
      alerts.push({
        type: 'goal',
        severity: 'warning',
        title: `Goal deadline approaching: ${g.name}`,
        message: `${days} day(s) left to reach target`,
        amount: g.targetAmount - g.currentAmount,
      });
    }
  }

  res.json({ alerts });
}
