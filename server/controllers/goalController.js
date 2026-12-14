import SavingsGoal from '../models/SavingsGoal.js';

export async function getGoals(req, res) {
  const goals = await SavingsGoal.find({ user: req.user._id })
    .sort({ targetDate: 1, createdAt: -1 })
    .lean();

  res.json({ goals });
}

export async function createGoal(req, res) {
  const { name, category, targetAmount, currentAmount, targetDate, notes } = req.body;

  const goal = await SavingsGoal.create({
    user: req.user._id,
    name,
    category: category || 'Emergency Fund',
    targetAmount: Number(targetAmount),
    currentAmount: Number(currentAmount || 0),
    targetDate: new Date(`${targetDate}T12:00:00.000Z`),
    notes: notes || '',
  });

  res.status(201).json({ goal });
}

export async function updateGoal(req, res) {
  const { id } = req.params;
  const { name, category, targetAmount, currentAmount, targetDate, notes } = req.body;

  const goal = await SavingsGoal.findOne({ _id: id, user: req.user._id });
  if (!goal) {
    return res.status(404).json({ message: 'Savings goal not found.' });
  }

  if (name !== undefined) goal.name = name;
  if (category !== undefined) goal.category = category;
  if (targetAmount !== undefined) goal.targetAmount = Number(targetAmount);
  if (currentAmount !== undefined) goal.currentAmount = Number(currentAmount);
  if (targetDate !== undefined) goal.targetDate = new Date(`${targetDate}T12:00:00.000Z`);
  if (notes !== undefined) goal.notes = notes;

  await goal.save();
  res.json({ goal });
}

export async function contributeToGoal(req, res) {
  const { id } = req.params;
  const amount = Number(req.body.amount);

  if (!amount || Number.isNaN(amount) || amount <= 0) {
    return res.status(400).json({ message: 'Contribution amount must be greater than 0.' });
  }

  const goal = await SavingsGoal.findOneAndUpdate(
    { _id: id, user: req.user._id },
    { $inc: { currentAmount: amount } },
    { new: true, runValidators: true }
  );

  if (!goal) {
    return res.status(404).json({ message: 'Savings goal not found.' });
  }

  res.json({ goal });
}

export async function deleteGoal(req, res) {
  const { id } = req.params;
  const deleted = await SavingsGoal.findOneAndDelete({ _id: id, user: req.user._id });
  if (!deleted) {
    return res.status(404).json({ message: 'Savings goal not found.' });
  }

  res.json({ message: 'Savings goal deleted successfully.' });
}
