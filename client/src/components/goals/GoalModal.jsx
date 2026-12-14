import { useEffect, useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { Input, Select, Textarea } from '../ui/Input';
import { GOAL_PRESET_CATEGORIES } from '../../constants/finance';
import { toInputDate } from '../../utils/formatters';
import api, { getErrorMessage } from '../../api/axios';
import { useToast } from '../../context/ToastContext';

export function GoalModal({ isOpen, onClose, onSuccess, initialData = null }) {
  const toast = useToast();
  const isEditing = Boolean(initialData?._id);

  const [form, setForm] = useState({
    name: '',
    category: GOAL_PRESET_CATEGORIES[0],
    targetAmount: '',
    currentAmount: '0',
    targetDate: '',
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      setForm({
        name: initialData.name || '',
        category: initialData.category || GOAL_PRESET_CATEGORIES[0],
        targetAmount:
          initialData.targetAmount !== undefined ? String(initialData.targetAmount) : '',
        currentAmount:
          initialData.currentAmount !== undefined ? String(initialData.currentAmount) : '0',
        targetDate: toInputDate(initialData.targetDate),
        notes: initialData.notes || '',
      });
    } else {
      const sixMonthsOut = new Date();
      sixMonthsOut.setMonth(sixMonthsOut.getMonth() + 6);
      setForm({
        name: '',
        category: GOAL_PRESET_CATEGORIES[0],
        targetAmount: '',
        currentAmount: '0',
        targetDate: toInputDate(sixMonthsOut),
        notes: '',
      });
    }
    setErrors({});
  }, [isOpen, initialData]);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Goal name is required.';
    const target = Number(form.targetAmount);
    if (!form.targetAmount || Number.isNaN(target) || target <= 0) {
      next.targetAmount = 'Enter a target amount greater than 0.';
    }
    const current = Number(form.currentAmount || 0);
    if (Number.isNaN(current) || current < 0) {
      next.currentAmount = 'Current saved amount cannot be negative.';
    }
    if (!form.targetDate) next.targetDate = 'Target date is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        category: form.category,
        targetAmount: Number(form.targetAmount),
        currentAmount: Number(form.currentAmount || 0),
        targetDate: form.targetDate,
        notes: form.notes.trim(),
      };
      if (isEditing) {
        await api.put(`/goals/${initialData._id}`, payload);
        toast.success('Savings goal updated.');
      } else {
        await api.post('/goals', payload);
        toast.success('Savings goal created!');
      }
      onSuccess?.();
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save goal.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Savings Goal' : 'Create Savings Goal'}
      subtitle="Set a clear target amount and deadline."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id="goal-name"
            label="Goal Name"
            placeholder="e.g., Emergency Fund"
            value={form.name}
            error={errors.name}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, name: e.target.value }));
              if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
            }}
            required
          />

          <Select
            id="goal-category"
            label="Goal Type"
            value={form.category}
            onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
          >
            {GOAL_PRESET_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </Select>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id="goal-target"
            label="Target Amount"
            type="number"
            step="1"
            min="1"
            placeholder="e.g., 250000"
            value={form.targetAmount}
            error={errors.targetAmount}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, targetAmount: e.target.value }));
              if (errors.targetAmount) setErrors((prev) => ({ ...prev, targetAmount: '' }));
            }}
            required
          />

          <Input
            id="goal-current"
            label="Current Saved Amount"
            type="number"
            step="1"
            min="0"
            placeholder="0"
            value={form.currentAmount}
            error={errors.currentAmount}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, currentAmount: e.target.value }));
              if (errors.currentAmount) setErrors((prev) => ({ ...prev, currentAmount: '' }));
            }}
          />
        </div>

        <Input
          id="goal-date"
          label="Target Date"
          type="date"
          value={form.targetDate}
          error={errors.targetDate}
          onChange={(e) => {
            setForm((prev) => ({ ...prev, targetDate: e.target.value }));
            if (errors.targetDate) setErrors((prev) => ({ ...prev, targetDate: '' }));
          }}
          required
        />

        <Textarea
          id="goal-notes"
          label="Notes"
          placeholder="Optional savings plan or milestone notes..."
          value={form.notes}
          onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
        />

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {isEditing ? 'Save Changes' : 'Create Goal'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export function ContributeModal({ isOpen, onClose, onSuccess, goal }) {
  const toast = useToast();
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setAmount('');
      setError('');
    }
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const num = Number(amount);
    if (!amount || Number.isNaN(num) || num <= 0) {
      setError('Enter a valid contribution greater than 0.');
      return;
    }

    setSubmitting(true);
    try {
      await api.patch(`/goals/${goal._id}/contribute`, { amount: num });
      toast.success(`Added contribution to ${goal.name}!`);
      onSuccess?.();
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to add contribution.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Savings Contribution"
      subtitle={goal ? `Goal: ${goal.name}` : ''}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          id="contribute-amount"
          label="Contribution Amount"
          type="number"
          step="1"
          min="1"
          placeholder="e.g., 5000"
          value={amount}
          error={error}
          onChange={(e) => {
            setAmount(e.target.value);
            if (error) setError('');
          }}
          required
        />
        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            Add Funds
          </Button>
        </div>
      </form>
    </Modal>
  );
}
