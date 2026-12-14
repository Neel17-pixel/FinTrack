import { useEffect, useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { Input, Select } from '../ui/Input';
import { EXPENSE_CATEGORIES, MONTHS } from '../../constants/finance';
import api, { getErrorMessage } from '../../api/axios';
import { useToast } from '../../context/ToastContext';

export default function BudgetModal({
  isOpen,
  onClose,
  onSuccess,
  initialData = null,
  defaultMonth,
  defaultYear,
}) {
  const toast = useToast();
  const isEditing = Boolean(initialData?._id);

  const [form, setForm] = useState({
    category: EXPENSE_CATEGORIES[0],
    amount: '',
    month: defaultMonth || new Date().getMonth() + 1,
    year: defaultYear || new Date().getFullYear(),
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      setForm({
        category: initialData.category || EXPENSE_CATEGORIES[0],
        amount: initialData.amount !== undefined ? String(initialData.amount) : '',
        month: initialData.month || defaultMonth || new Date().getMonth() + 1,
        year: initialData.year || defaultYear || new Date().getFullYear(),
      });
    } else {
      setForm({
        category: EXPENSE_CATEGORIES[0],
        amount: '',
        month: defaultMonth || new Date().getMonth() + 1,
        year: defaultYear || new Date().getFullYear(),
      });
    }
    setErrors({});
  }, [isOpen, initialData, defaultMonth, defaultYear]);

  const validate = () => {
    const next = {};
    const amt = Number(form.amount);
    if (!form.amount || Number.isNaN(amt) || amt <= 0) {
      next.amount = 'Enter a valid monthly budget greater than 0.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        category: form.category,
        amount: Number(form.amount),
        month: Number(form.month),
        year: Number(form.year),
      };

      if (isEditing) {
        await api.put(`/budgets/${initialData._id}`, payload);
        toast.success('Budget updated successfully.');
      } else {
        await api.post('/budgets', payload);
        toast.success('Budget saved successfully.');
      }
      onSuccess?.();
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save budget.'));
    } finally {
      setSubmitting(false);
    }
  };

  const currentYear = new Date().getFullYear();
  const years = [currentYear - 1, currentYear, currentYear + 1];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Monthly Budget' : 'Set Monthly Budget'}
      subtitle="Assign a spending limit for an expense category."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Select
          id="budget-category"
          label="Expense Category"
          value={form.category}
          onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
          disabled={isEditing}
          required
        >
          {EXPENSE_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </Select>

        <Input
          id="budget-amount"
          label="Monthly Budget Limit"
          type="number"
          step="1"
          min="1"
          placeholder="e.g., 10000"
          value={form.amount}
          error={errors.amount}
          onChange={(e) => {
            setForm((prev) => ({ ...prev, amount: e.target.value }));
            if (errors.amount) setErrors((prev) => ({ ...prev, amount: '' }));
          }}
          required
        />

        <div className="grid grid-cols-2 gap-4">
          <Select
            id="budget-month"
            label="Month"
            value={form.month}
            onChange={(e) => setForm((prev) => ({ ...prev, month: Number(e.target.value) }))}
            disabled={isEditing}
          >
            {MONTHS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </Select>

          <Select
            id="budget-year"
            label="Year"
            value={form.year}
            onChange={(e) => setForm((prev) => ({ ...prev, year: Number(e.target.value) }))}
            disabled={isEditing}
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {isEditing ? 'Update Budget' : 'Save Budget'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
