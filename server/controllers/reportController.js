import Transaction from '../models/Transaction.js';
import { getYearBounds } from '../utils/dateRange.js';

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export async function getReports(req, res) {
  const year = Number(req.query.year) || new Date().getFullYear();
  const { startDate, endDate } = req.query;

  const { start: yearStart, end: yearEnd } = getYearBounds(year);

  const customDateFilter = { user: req.user._id };
  if (startDate || endDate) {
    customDateFilter.date = {};
    if (startDate) customDateFilter.date.$gte = new Date(`${startDate}T00:00:00.000Z`);
    if (endDate) customDateFilter.date.$lte = new Date(`${endDate}T23:59:59.999Z`);
  } else {
    customDateFilter.date = { $gte: yearStart, $lte: yearEnd };
  }

  const [monthlyAgg, overviewAgg, categoryAgg] = await Promise.all([
    Transaction.aggregate([
      {
        $match: {
          user: req.user._id,
          date: { $gte: yearStart, $lte: yearEnd },
        },
      },
      {
        $group: {
          _id: { month: { $month: '$date' }, type: '$type' },
          total: { $sum: '$amount' },
        },
      },
    ]),
    Transaction.aggregate([
      { $match: customDateFilter },
      { $group: { _id: '$type', total: { $sum: '$amount' } } },
    ]),
    Transaction.aggregate([
      { $match: { ...customDateFilter, type: 'expense' } },
      {
        $group: {
          _id: '$category',
          amount: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { amount: -1 } },
    ]),
  ]);

  const monthLookup = new Map();
  for (const row of monthlyAgg) {
    monthLookup.set(`${row._id.month}-${row._id.type}`, row.total);
  }

  const monthlyComparison = SHORT_MONTHS.map((label, idx) => {
    const m = idx + 1;
    const income = monthLookup.get(`${m}-income`) || 0;
    const expense = monthLookup.get(`${m}-expense`) || 0;
    return {
      month: label,
      income,
      expense,
      savings: income - expense,
    };
  });

  const overviewMap = new Map(overviewAgg.map((i) => [i._id, i.total]));
  const totalIncome = overviewMap.get('income') || 0;
  const totalExpenses = overviewMap.get('expense') || 0;
  const netSavings = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? Math.max(0, (netSavings / totalIncome) * 100) : 0;

  const categoryBreakdown = categoryAgg.map((item) => ({
    category: item._id,
    amount: item.amount,
    count: item.count,
  }));

  res.json({
    overview: {
      totalIncome,
      totalExpenses,
      netSavings,
      savingsRate,
    },
    monthlyComparison,
    categoryBreakdown,
  });
}
