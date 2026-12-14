import { useEffect, useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { Input, Select, Textarea } from '../ui/Input';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
} from '../../constants/finance';
import { toInputDate } from '../../utils/formatters';
import api, { getErrorMessage } from '../../api/axios';
import { useToast } from '../../context/ToastContext';

export default function TransactionModal({
  isOpen,
  onClose,
  onSuccess,
  initialData = null,
  fixedType = null, // 'income' | 'expense' | null
}) {
  const toast = useToast();
  const isEditing = Boolean(initialData?._id);

  const [form, setForm] = useState({
    type: fixedType || 'expense',
    title: '',
    amount: '',
    category: '',
    date: toInputDate(new Date()),
    paymentMethod: 'UPI',
    description: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      const txType = fixedType || initialData.type || 'expense';
      setForm({
        type: txType,
        title: initialData.title || '',
        amount: initialData.amount !== undefined ? String(initialData.amount) : '',
        category:
          initialData.category ||
          (txType === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]),
        date: toInputDate(initialData.date || new Date()),
        paymentMethod: initialData.paymentMethod || 'UPI',
        description: initialData.description || '',
      });
    } else {
      const txType = fixedType || 'expense';
      setForm({
        type: txType,
        title: '',
        amount: '',
        category: txType === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0],
        date: toInputDate(new Date()),
        paymentMethod: 'UPI',
        description: '',
      });
    }
    setErrors({});
  }, [isOpen, initialData, fixedType]);

  const categories = form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeChange = (nextType) => {
    const nextCategories = nextType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    setForm((prev) => ({
      ...prev,
      type: nextType,
      category: nextCategories.includes(prev.category) ? prev.category : nextCategories[0],
    }));
  };

  const validate = () => {
    const next = {};
    if (!form.title.trim()) {
      next.title = form.type === 'income' ? 'Income source / title is required.' : 'Expense title is required.';
    }
    const amt = Number(form.amount);
    if (!form.amount || Number.isNaN(amt) || amt <= 0) {
      next.amount = 'Enter a valid amount greater than 0.';
    }
    if (!form.category) {
      next.category = 'Please select a category.';
    }
    if (!form.date) {
      next.date = 'Date is required.';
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
        type: form.type,
        title: form.title.trim(),
        amount: Number(form.amount),
        category: form.category,
        date: form.date,
        paymentMethod: form.type === 'expense' ? form.paymentMethod : 'Bank Transfer',
        description: form.description.trim(),
      };

      if (isEditing) {
        await api.put(`/transactions/${initialData._id}`, payload);
        toast.success(`${form.type === 'income' ? 'Income' : 'Expense'} updated successfully.`);
      } else {
        await api.post('/transactions', payload);
        toast.success(`${form.type === 'income' ? 'Income' : 'Expense'} added successfully.`);
      }
      onSuccess?.();
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save transaction.'));
    } finally {
      setSubmitting(false);
    }
  };

  const modalTitle = isEditing
    ? `Edit ${form.type === 'income' ? 'Income' : 'Expense'}`
    : fixedType === 'income'
    ? 'Add Income'
    : fixedType === 'expense'
    ? 'Add Expense'
    : 'Add Transaction';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={modalTitle}>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {!fixedType && (
          <div>
            <span className="mb-1.5 block text-sm font-medium text-[#111827]">Transaction Type</span>
            <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-1">
              {['expense', 'income'].map((typeOption) => (
                <button
                  key={typeOption}
                  type="button"
                  onClick={() => handleTypeChange(typeOption)}
                  className={`rounded-lg py-2 text-sm font-medium capitalize transition-colors ${
                    form.type === typeOption
                      ? typeOption === 'income'
                        ? 'bg-white text-[#16A34A] shadow-sm border border-[#E2E8F0]'
                        : 'bg-white text-[#DC2626] shadow-sm border border-[#E2E8F0]'
                      : 'text-[#64748B] hover:text-[#111827]'
                  }`}
                >
                  {typeOption}
                </button>
              ))}
            </div>
          </div>
        )}

        <Input
          id="tx-title"
          label={form.type === 'income' ? 'Title / Source' : 'Title / Merchant'}
          placeholder={form.type === 'income' ? 'e.g., Monthly Salary' : 'e.g., Grocery Store'}
          value={form.title}
          error={errors.title}
          onChange={(e) => {
            setForm((prev) => ({ ...prev, title: e.target.value }));
            if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
          }}
          required
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id="tx-amount"
            label="Amount"
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            value={form.amount}
            error={errors.amount}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, amount: e.target.value }));
              if (errors.amount) setErrors((prev) => ({ ...prev, amount: '' }));
            }}
            required
          />

          <Input
            id="tx-date"
            label="Date"
            type="date"
            value={form.date}
            error={errors.date}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, date: e.target.value }));
              if (errors.date) setErrors((prev) => ({ ...prev, date: '' }));
            }}
            required
          />
        </div>

        <div className={`grid grid-cols-1 gap-4 ${form.type === 'expense' ? 'sm:grid-cols-2' : ''}`}>
          <Select
            id="tx-category"
            label="Category"
            value={form.category}
            error={errors.category}
            onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
            required
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </Select>

          {form.type === 'expense' && (
            <Select
              id="tx-payment-method"
              label="Payment Method"
              value={form.paymentMethod}
              onChange={(e) => setForm((prev) => ({ ...prev, paymentMethod: e.target.value }))}
            >
              {PAYMENT_METHODS.map((pm) => (
                <option key={pm} value={pm}>
                  {pm}
                </option>
              ))}
            </Select>
          )}
        </div>

        <Textarea
          id="tx-description"
          label="Description / Notes"
          placeholder="Optional details about this transaction..."
          value={form.description}
          onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
        />

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {isEditing ? 'Save Changes' : `Add ${form.type === 'income' ? 'Income' : 'Expense'}`}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
