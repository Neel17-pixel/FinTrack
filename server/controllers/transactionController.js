import Transaction from '../models/Transaction.js';
import { getMonthBounds, parsePositiveInt } from '../utils/dateRange.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function getTransactions(req, res) {
  const {
    type,
    category,
    paymentMethod,
    search,
    startDate,
    endDate,
    sortBy = 'date',
    sortOrder = 'desc',
  } = req.query;

  const page = parsePositiveInt(req.query.page, 1);
  const limit = Math.min(parsePositiveInt(req.query.limit, 10), 100);

  const filter = { user: req.user._id };

  if (type === 'income' || type === 'expense') {
    filter.type = type;
  }
  if (category) {
    filter.category = category;
  }
  if (paymentMethod) {
    filter.paymentMethod = paymentMethod;
  }
  if (startDate || endDate) {
    filter.date = {};
    if (startDate) {
      filter.date.$gte = new Date(`${startDate}T00:00:00.000Z`);
    }
    if (endDate) {
      filter.date.$lte = new Date(`${endDate}T23:59:59.999Z`);
    }
  }
  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: regex }, { category: regex }, { description: regex }];
  }

  const allowedSortFields = new Set(['date', 'amount', 'createdAt']);
  const safeSortField = allowedSortFields.has(sortBy) ? sortBy : 'date';
  const safeSortOrder = sortOrder === 'asc' ? 1 : -1;

  const skip = (page - 1) * limit;

  const [transactions, total] = await Promise.all([
    Transaction.find(filter)
      .sort({ [safeSortField]: safeSortOrder, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Transaction.countDocuments(filter),
  ]);

  let stats = null;
  if (type === 'income' || type === 'expense') {
    const now = new Date();
    const { start: monthStart, end: monthEnd } = getMonthBounds(
      now.getMonth() + 1,
      now.getFullYear()
    );

    const [totalAgg, monthAgg, topCatAgg] = await Promise.all([
      Transaction.aggregate([
        { $match: filter },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Transaction.aggregate([
        {
          $match: {
            user: req.user._id,
            type,
            date: { $gte: monthStart, $lte: monthEnd },
          },
        },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Transaction.aggregate([
        { $match: { user: req.user._id, type } },
        { $group: { _id: '$category', total: { $sum: '$amount' } } },
        { $sort: { total: -1 } },
        { $limit: 1 },
      ]),
    ]);

    stats = {
      totalAmount: totalAgg[0]?.total || 0,
      monthAmount: monthAgg[0]?.total || 0,
      topCategory: topCatAgg[0]?._id || '—',
    };
  }

  res.json({
    transactions,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
    ...(stats ? { stats } : {}),
  });
}

export async function createTransaction(req, res) {
  const { type, title, amount, category, date, paymentMethod, description } = req.body;

  const transaction = await Transaction.create({
    user: req.user._id,
    type,
    title,
    amount: Number(amount),
    category,
    date: date ? new Date(`${date}T12:00:00.000Z`) : new Date(),
    paymentMethod: type === 'expense' ? paymentMethod || 'UPI' : 'Bank Transfer',
    description: description || '',
  });

  res.status(201).json({ transaction });
}

export async function updateTransaction(req, res) {
  const { id } = req.params;
  const { type, title, amount, category, date, paymentMethod, description } = req.body;

  const transaction = await Transaction.findOne({ _id: id, user: req.user._id });
  if (!transaction) {
    return res.status(404).json({ message: 'Transaction not found.' });
  }

  if (type !== undefined) transaction.type = type;
  if (title !== undefined) transaction.title = title;
  if (amount !== undefined) transaction.amount = Number(amount);
  if (category !== undefined) transaction.category = category;
  if (date !== undefined) transaction.date = new Date(`${date}T12:00:00.000Z`);
  if (paymentMethod !== undefined) transaction.paymentMethod = paymentMethod;
  if (description !== undefined) transaction.description = description;

  await transaction.save();
  res.json({ transaction });
}

export async function deleteTransaction(req, res) {
  const { id } = req.params;
  const deleted = await Transaction.findOneAndDelete({ _id: id, user: req.user._id });

  if (!deleted) {
    return res.status(404).json({ message: 'Transaction not found.' });
  }

  res.json({ message: 'Transaction deleted successfully.' });
}
