import { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  PieChart,
  AlertTriangle,
  CheckCircle2,
  Pencil,
  Trash2,
  Wallet,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api, { getErrorMessage } from '../api/axios';
import { MONTHS } from '../constants/finance';
import { formatCurrency } from '../utils/formatters';
import StatCard from '../components/ui/StatCard';
import { Card } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import ProgressBar from '../components/ui/ProgressBar';
import EmptyState from '../components/ui/EmptyState';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { StatCardSkeleton } from '../components/ui/Skeleton';
import BudgetModal from '../components/budgets/BudgetModal';

export default function BudgetsPage() {
  const { currency } = useAuth();
  const toast = useToast();

  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [budgets, setBudgets] = useState([]);
  const [totals, setTotals] = useState({ totalBudget: 0, totalSpent: 0, remaining: 0 });
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const years = [now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1];
  const selectedMonthLabel = MONTHS.find((m) => m.value === month)?.label || '';

  const fetchBudgets = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/budgets', { params: { month, year } });
      setBudgets(data.budgets || []);
      setTotals(
        data.summary || {
          totalBudget: 0,
          totalSpent: 0,
          remaining: 0,
        }
      );
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load budgets.'));
    } finally {
      setLoading(false);
    }
  }, [month, year, toast]);

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/budgets/${deleteTarget._id}`);
      toast.success('Budget deleted.');
      setDeleteTarget(null);
      fetchBudgets();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete budget.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-[#64748B]">
          Allocate spending limits per category for{' '}
          <span className="font-semibold text-[#111827]">
            {selectedMonthLabel} {year}
          </span>
          .
        </p>
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Budget month"
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm font-medium text-[#111827] focus:border-[#16A34A] focus:outline-none"
          >
            {MONTHS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Budget year"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm font-medium text-[#111827] focus:border-[#16A34A] focus:outline-none"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <Button
            size="sm"
            className="h-9"
            onClick={() => {
              setEditingBudget(null);
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Set Budget
          </Button>
        </div>
      </div>

      {/* Overview Cards */}
      {loading && budgets.length === 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            title="Total Budgeted"
            value={formatCurrency(totals.totalBudget, currency)}
            subtitle={`${budgets.length} categories configured`}
            icon={PieChart}
            tone="green"
          />
          <StatCard
            title="Total Spent (Budgeted)"
            value={formatCurrency(totals.totalSpent, currency)}
            subtitle={
              totals.totalBudget > 0
                ? `${Math.round((totals.totalSpent / totals.totalBudget) * 100)}% of budget used`
                : 'No budget set'
            }
            icon={Wallet}
            tone={totals.totalSpent > totals.totalBudget && totals.totalBudget > 0 ? 'red' : 'amber'}
          />
          <StatCard
            title="Remaining Budget"
            value={formatCurrency(Math.max(0, totals.remaining), currency)}
            subtitle={
              totals.remaining < 0
                ? `Over budget by ${formatCurrency(Math.abs(totals.remaining), currency)}`
                : 'Available to spend'
            }
            icon={ShieldAlert}
            tone={totals.remaining < 0 ? 'red' : 'green'}
            valueClassName={totals.remaining < 0 ? 'text-[#DC2626]' : 'text-[#16A34A]'}
          />
        </div>
      )}

      {/* Budget Cards Grid */}
      {!loading && budgets.length === 0 ? (
        <EmptyState
          icon={PieChart}
          title={`No budgets for ${selectedMonthLabel} ${year}`}
          description="Set monthly spending limits for categories like Food, Shopping, Bills, and Travel to receive automatic overspending alerts."
          actionLabel="Set Category Budget"
          onAction={() => {
            setEditingBudget(null);
            setModalOpen(true);
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {budgets.map((b) => {
            const pct = b.amount > 0 ? (b.spent / b.amount) * 100 : 0;
            const remaining = b.amount - b.spent;
            const isExceeded = pct >= 100;
            const isWarning = pct >= 80 && pct < 100;

            return (
              <Card key={b._id} className="p-5 flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-[#111827]">{b.category}</h3>
                    <p className="mt-0.5 text-xs text-[#64748B]">
                      Monthly limit: {formatCurrency(b.amount, currency)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingBudget(b);
                        setModalOpen(true);
                      }}
                      aria-label={`Edit ${b.category} budget`}
                      className="rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100 hover:text-[#111827]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(b)}
                      aria-label={`Delete ${b.category} budget`}
                      className="rounded-lg p-1.5 text-[#64748B] hover:bg-red-50 hover:text-[#DC2626]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="font-medium text-[#111827]">
                      Spent: {formatCurrency(b.spent, currency)}
                    </span>
                    <span className="font-semibold text-[#64748B]">{Math.round(pct)}%</span>
                  </div>
                  <ProgressBar value={b.spent} max={b.amount} height="h-2.5" />
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3">
                  <span
                    className={`text-xs font-medium tabular-nums ${
                      remaining < 0 ? 'text-[#DC2626]' : 'text-[#64748B]'
                    }`}
                  >
                    {remaining >= 0
                      ? `${formatCurrency(remaining, currency)} left`
                      : `Exceeded by ${formatCurrency(Math.abs(remaining), currency)}`}
                  </span>

                  {isExceeded ? (
                    <Badge variant="danger">
                      <AlertTriangle className="h-3 w-3" /> Exceeded
                    </Badge>
                  ) : isWarning ? (
                    <Badge variant="warning">
                      <AlertTriangle className="h-3 w-3" /> Near limit
                    </Badge>
                  ) : (
                    <Badge variant="success">
                      <CheckCircle2 className="h-3 w-3" /> On track
                    </Badge>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <BudgetModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingBudget(null);
        }}
        initialData={editingBudget}
        defaultMonth={month}
        defaultYear={year}
        onSuccess={fetchBudgets}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Budget"
        message={`Are you sure you want to remove the "${deleteTarget?.category}" budget for ${selectedMonthLabel} ${year}?`}
      />
    </div>
  );
}
