import { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Search,
  TrendingDown,
  Calendar,
  Tag,
  Pencil,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api, { getErrorMessage } from '../api/axios';
import { EXPENSE_CATEGORIES, PAYMENT_METHODS } from '../constants/finance';
import { formatCurrency, formatDate } from '../utils/formatters';
import StatCard from '../components/ui/StatCard';
import { Card } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import Pagination from '../components/ui/Pagination';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { StatCardSkeleton, TableSkeleton } from '../components/ui/Skeleton';
import TransactionModal from '../components/transactions/TransactionModal';

export default function ExpensesPage() {
  const { currency } = useAuth();
  const toast = useToast();

  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({ totalAmount: 0, monthAmount: 0, topCategory: '—' });
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0, limit: 10 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        type: 'expense',
        page,
        limit: 10,
        sortBy: 'date',
        sortOrder: 'desc',
      };
      if (search.trim()) params.search = search.trim();
      if (category) params.category = category;
      if (paymentMethod) params.paymentMethod = paymentMethod;

      const { data } = await api.get('/transactions', { params });
      setItems(data.transactions || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0, limit: 10 });
      if (data.stats) {
        setStats(data.stats);
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load expenses.'));
    } finally {
      setLoading(false);
    }
  }, [page, search, category, paymentMethod, toast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchExpenses();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchExpenses]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/transactions/${deleteTarget._id}`);
      toast.success('Expense deleted.');
      setDeleteTarget(null);
      fetchExpenses();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete expense.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-[#64748B]">
          Track daily purchases, recurring bills, healthcare, travel, and payment methods.
        </p>
        <Button
          onClick={() => {
            setEditingItem(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Add Expense
        </Button>
      </div>

      {/* Summary Cards */}
      {loading && items.length === 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            title="Total Recorded Expenses"
            value={formatCurrency(stats.totalAmount, currency)}
            subtitle={`${pagination.total} matching entries`}
            icon={TrendingDown}
            tone="red"
          />
          <StatCard
            title="This Month"
            value={formatCurrency(stats.monthAmount, currency)}
            subtitle="Current month spending"
            icon={Calendar}
            tone="red"
          />
          <StatCard
            title="Top Category"
            value={stats.topCategory || '—'}
            subtitle="Highest spending category"
            icon={Tag}
            tone="slate"
          />
        </div>
      )}

      {/* Search & Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              placeholder="Search merchant, description, or category..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="h-10 w-full rounded-lg border border-[#E2E8F0] bg-white pl-9 pr-3 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:border-[#16A34A] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by expense category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm text-[#111827] focus:border-[#16A34A] focus:outline-none"
          >
            <option value="">All Categories</option>
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by payment method"
            value={paymentMethod}
            onChange={(e) => {
              setPaymentMethod(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm text-[#111827] focus:border-[#16A34A] focus:outline-none"
          >
            <option value="">All Payment Methods</option>
            {PAYMENT_METHODS.map((pm) => (
              <option key={pm} value={pm}>
                {pm}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {/* Expense History */}
      {loading ? (
        <TableSkeleton rows={5} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={TrendingDown}
          title="No expenses found"
          description="Record an expense to monitor your spending habits and category budgets."
          actionLabel="Add Expense"
          onAction={() => {
            setEditingItem(null);
            setModalOpen(true);
          }}
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-medium uppercase tracking-wider text-[#64748B]">
                  <th className="px-5 py-3.5">Expense / Description</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Payment Method</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5 text-right">Amount</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {items.map((item) => (
                  <tr key={item._id} className="hover:bg-[#F8FAFC]/80 transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-[#111827]">{item.title}</p>
                      {item.description && (
                        <p className="text-xs text-[#64748B] truncate max-w-xs">
                          {item.description}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant="neutral">{item.category}</Badge>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#64748B]">
                      {item.paymentMethod || '—'}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-xs text-[#64748B]">
                      {formatDate(item.date)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-[#DC2626] whitespace-nowrap tabular-nums">
                      -{formatCurrency(item.amount, currency)}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingItem(item);
                            setModalOpen(true);
                          }}
                          aria-label={`Edit ${item.title}`}
                          className="rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100 hover:text-[#111827]"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          aria-label={`Delete ${item.title}`}
                          className="rounded-lg p-1.5 text-[#64748B] hover:bg-red-50 hover:text-[#DC2626]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-[#E2E8F0] md:hidden">
            {items.map((item) => (
              <div key={item._id} className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-[#111827]">{item.title}</p>
                    <p className="text-xs text-[#64748B]">
                      {formatDate(item.date)} · {item.paymentMethod || 'Cash'}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-[#DC2626] tabular-nums">
                    -{formatCurrency(item.amount, currency)}
                  </p>
                </div>
                <div className="flex items-center justify-between">
                  <Badge variant="neutral">{item.category}</Badge>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingItem(item);
                        setModalOpen(true);
                      }}
                      className="rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="rounded-lg p-1.5 text-[#64748B] hover:bg-red-50 hover:text-[#DC2626]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            limit={pagination.limit}
            onPageChange={setPage}
          />
        </Card>
      )}

      <TransactionModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingItem(null);
        }}
        initialData={editingItem}
        fixedType="expense"
        onSuccess={fetchExpenses}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Expense"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
      />
    </div>
  );
}
