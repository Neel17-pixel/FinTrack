import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Plus,
  ArrowRight,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api, { getErrorMessage } from '../api/axios';
import { CATEGORY_COLORS, MONTHS } from '../constants/finance';
import { formatCurrency, formatDate } from '../utils/formatters';
import StatCard from '../components/ui/StatCard';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import ProgressBar from '../components/ui/ProgressBar';
import EmptyState from '../components/ui/EmptyState';
import { StatCardSkeleton, ChartSkeleton, TableSkeleton } from '../components/ui/Skeleton';
import TransactionModal from '../components/transactions/TransactionModal';
import ChartTooltip from '../components/charts/ChartTooltip';

export default function DashboardPage() {
  const { currency } = useAuth();
  const toast = useToast();

  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [txModalOpen, setTxModalOpen] = useState(false);

  const years = [now.getFullYear() - 2, now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1];

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/dashboard/summary', {
        params: { month, year },
      });
      setSummary(data);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, [month, year, toast]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleLoadSampleData = async () => {
    setSeeding(true);
    try {
      await api.post('/seed/sample');
      toast.success('Sample financial data loaded into your account!');
      await fetchDashboard();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load sample data.'));
    } finally {
      setSeeding(false);
    }
  };

  const selectedMonthLabel = MONTHS.find((m) => m.value === month)?.label || '';

  if (loading && !summary) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="xl:col-span-7">
            <ChartSkeleton />
          </div>
          <div className="xl:col-span-5">
            <ChartSkeleton />
          </div>
        </div>
        <TableSkeleton rows={5} />
      </div>
    );
  }

  const cards = summary?.cards || {
    totalBalance: 0,
    monthlyIncome: 0,
    monthlyExpenses: 0,
    totalSavings: 0,
    monthlyNetSavings: 0,
  };
  const trendData = summary?.incomeVsExpense || [];
  const expenseBreakdown = summary?.expenseBreakdown || [];
  const recentTransactions = summary?.recentTransactions || [];
  const budgetProgress = summary?.budgetProgress || [];
  const goalsProgress = summary?.goalsProgress || [];
  const hasAnyData = summary?.hasAnyData ?? false;

  return (
    <div className="space-y-6">
      {/* Top Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-[#64748B]">
            Showing financial snapshot for{' '}
            <span className="font-semibold text-[#111827]">
              {selectedMonthLabel} {year}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Select month"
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
            aria-label="Select year"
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

          <Button size="sm" className="h-9" onClick={() => setTxModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Transaction
          </Button>
        </div>
      </div>

      {/* Onboarding Banner when user has no records yet */}
      {!hasAnyData && (
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-emerald-200 bg-[#F0FDF4] p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#16A34A] text-white">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#111827]">
                Welcome to FinTrack! Your workspace is ready.
              </h2>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Start by adding your first income or expense, or load realistic sample records to
                explore charts, budgets, and savings goals right away.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              loading={seeding}
              onClick={handleLoadSampleData}
            >
              Load Sample Data
            </Button>
            <Button size="sm" onClick={() => setTxModalOpen(true)}>
              <Plus className="h-4 w-4" />
              Add First Transaction
            </Button>
          </div>
        </div>
      )}

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Balance"
          value={formatCurrency(cards.totalBalance, currency)}
          subtitle="All-time net cashflow"
          icon={Wallet}
          tone={cards.totalBalance >= 0 ? 'green' : 'red'}
        />
        <StatCard
          title="Monthly Income"
          value={formatCurrency(cards.monthlyIncome, currency)}
          subtitle={`${selectedMonthLabel} earnings`}
          icon={TrendingUp}
          tone="green"
          valueClassName="text-[#16A34A]"
        />
        <StatCard
          title="Monthly Expenses"
          value={formatCurrency(cards.monthlyExpenses, currency)}
          subtitle={`${selectedMonthLabel} spending`}
          icon={TrendingDown}
          tone="red"
        />
        <StatCard
          title="Total Savings"
          value={formatCurrency(cards.totalSavings, currency)}
          subtitle={`Monthly net: ${formatCurrency(cards.monthlyNetSavings, currency)}`}
          icon={PiggyBank}
          tone="green"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Income vs Expense Line Chart */}
        <Card className="xl:col-span-7">
          <CardHeader
            action={
              <Link
                to="/reports"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#16A34A] hover:text-[#15803D]"
              >
                Full analytics <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          >
            <CardTitle subtitle="6-month trend ending in selected period">
              Income vs Expenses
            </CardTitle>
          </CardHeader>
          <CardContent>
            {trendData.every((d) => d.income === 0 && d.expense === 0) ? (
              <div className="flex h-72 items-center justify-center text-sm text-[#64748B]">
                No income or expense history in this 6-month window.
              </div>
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 12, fill: '#64748B' }}
                      axisLine={{ stroke: '#E2E8F0' }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 12, fill: '#64748B' }}
                      axisLine={false}
                      tickLine={false}
                      width={64}
                      tickFormatter={(val) => formatCurrency(val, currency, true)}
                    />
                    <Tooltip content={<ChartTooltip currency={currency} />} />
                    <Line
                      type="monotone"
                      dataKey="income"
                      name="Income"
                      stroke="#16A34A"
                      strokeWidth={2.5}
                      dot={{ r: 3.5, fill: '#16A34A', strokeWidth: 0 }}
                      activeDot={{ r: 5 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="expense"
                      name="Expenses"
                      stroke="#DC2626"
                      strokeWidth={2.5}
                      dot={{ r: 3.5, fill: '#DC2626', strokeWidth: 0 }}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Expense Category Breakdown Donut Chart */}
        <Card className="xl:col-span-5">
          <CardHeader>
            <CardTitle subtitle={`${selectedMonthLabel} ${year} category split`}>
              Expense Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            {expenseBreakdown.length === 0 ? (
              <div className="flex h-72 flex-col items-center justify-center text-center">
                <p className="text-sm text-[#64748B]">
                  No expenses recorded for {selectedMonthLabel} {year}.
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4 sm:flex-row xl:flex-col 2xl:flex-row">
                <div className="relative h-56 w-full max-w-[220px] shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={expenseBreakdown}
                        dataKey="amount"
                        nameKey="category"
                        cx="50%"
                        cy="50%"
                        innerRadius={58}
                        outerRadius={84}
                        paddingAngle={2.5}
                      >
                        {expenseBreakdown.map((entry) => (
                          <Cell
                            key={entry.category}
                            fill={CATEGORY_COLORS[entry.category] || '#64748B'}
                            stroke="none"
                          />
                        ))}
                      </Pie>
                      <Tooltip content={<ChartTooltip currency={currency} />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-[11px] font-medium text-[#64748B]">Total</span>
                    <span className="text-sm font-bold text-[#111827] tabular-nums">
                      {formatCurrency(cards.monthlyExpenses, currency, true)}
                    </span>
                  </div>
                </div>

                <div className="w-full flex-1 space-y-2.5">
                  {expenseBreakdown.slice(0, 6).map((item) => {
                    const pct =
                      cards.monthlyExpenses > 0
                        ? ((item.amount / cards.monthlyExpenses) * 100).toFixed(1)
                        : 0;
                    return (
                      <div key={item.category} className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{
                              backgroundColor: CATEGORY_COLORS[item.category] || '#64748B',
                            }}
                          />
                          <span className="truncate font-medium text-[#111827]">{item.category}</span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 tabular-nums">
                          <span className="text-[#64748B]">{pct}%</span>
                          <span className="font-semibold text-[#111827]">
                            {formatCurrency(item.amount, currency)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Grid: Recent Transactions + Budgets + Savings Goals */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Recent Transactions */}
        <Card className="xl:col-span-7">
          <CardHeader
            action={
              <Link
                to="/transactions"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#16A34A] hover:text-[#15803D]"
              >
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          >
            <CardTitle subtitle="Latest account activity">Recent Transactions</CardTitle>
          </CardHeader>

          {recentTransactions.length === 0 ? (
            <CardContent>
              <EmptyState
                title="No transactions yet"
                description="Record your income or expenses to see your recent financial activity here."
                actionLabel="Add Transaction"
                onAction={() => setTxModalOpen(true)}
              />
            </CardContent>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-medium uppercase tracking-wider text-[#64748B]">
                    <th className="px-5 py-3">Transaction</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-5 py-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {recentTransactions.map((tx) => (
                    <tr key={tx._id} className="hover:bg-[#F8FAFC]/80 transition-colors">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-[#111827]">{tx.title}</p>
                        {tx.type === 'expense' && tx.paymentMethod && (
                          <p className="text-xs text-[#64748B]">{tx.paymentMethod}</p>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant="neutral">{tx.category}</Badge>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-xs text-[#64748B]">
                        {formatDate(tx.date)}
                      </td>
                      <td
                        className={`px-5 py-3.5 text-right font-semibold whitespace-nowrap tabular-nums ${
                          tx.type === 'income' ? 'text-[#16A34A]' : 'text-[#DC2626]'
                        }`}
                      >
                        {tx.type === 'income' ? '+' : '-'}
                        {formatCurrency(tx.amount, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Budgets & Goals Progress */}
        <div className="space-y-6 xl:col-span-5">
          {/* Monthly Budget Progress */}
          <Card>
            <CardHeader
              action={
                <Link
                  to="/budgets"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#16A34A] hover:text-[#15803D]"
                >
                  Manage <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            >
              <CardTitle subtitle={`${selectedMonthLabel} ${year} category limits`}>
                Monthly Budget Progress
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {budgetProgress.length === 0 ? (
                <div className="py-4 text-center">
                  <p className="text-sm text-[#64748B]">No budgets configured for this month.</p>
                  <Link
                    to="/budgets"
                    className="mt-2 inline-block text-xs font-semibold text-[#16A34A] hover:underline"
                  >
                    Set category budgets →
                  </Link>
                </div>
              ) : (
                budgetProgress.slice(0, 4).map((b) => {
                  const pct = b.amount > 0 ? (b.spent / b.amount) * 100 : 0;
                  return (
                    <div key={b._id} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-1.5 font-medium text-[#111827]">
                          <span>{b.category}</span>
                          {pct >= 80 && (
                            <AlertTriangle
                              className={`h-3.5 w-3.5 ${
                                pct >= 100 ? 'text-[#DC2626]' : 'text-[#F59E0B]'
                              }`}
                            />
                          )}
                        </div>
                        <span className="text-[#64748B] tabular-nums">
                          <span className="font-semibold text-[#111827]">
                            {formatCurrency(b.spent, currency)}
                          </span>{' '}
                          / {formatCurrency(b.amount, currency)}
                        </span>
                      </div>
                      <ProgressBar value={b.spent} max={b.amount} />
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          {/* Savings Goals Progress */}
          <Card>
            <CardHeader
              action={
                <Link
                  to="/goals"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#16A34A] hover:text-[#15803D]"
                >
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            >
              <CardTitle subtitle="Tracking your milestones">Savings Goals</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {goalsProgress.length === 0 ? (
                <div className="py-4 text-center">
                  <p className="text-sm text-[#64748B]">No savings goals created yet.</p>
                  <Link
                    to="/goals"
                    className="mt-2 inline-block text-xs font-semibold text-[#16A34A] hover:underline"
                  >
                    Create a savings goal →
                  </Link>
                </div>
              ) : (
                goalsProgress.slice(0, 3).map((goal) => {
                  const pct =
                    goal.targetAmount > 0
                      ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100))
                      : 0;
                  return (
                    <div key={goal._id} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-medium text-[#111827]">{goal.name}</span>
                        <span className="shrink-0 font-semibold text-[#16A34A] tabular-nums">
                          {pct}%
                        </span>
                      </div>
                      <ProgressBar value={goal.currentAmount} max={goal.targetAmount} tone="brand" />
                      <div className="flex items-center justify-between text-[11px] text-[#64748B] tabular-nums">
                        <span>{formatCurrency(goal.currentAmount, currency)} saved</span>
                        <span>Target {formatCurrency(goal.targetAmount, currency)}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <TransactionModal
        isOpen={txModalOpen}
        onClose={() => setTxModalOpen(false)}
        onSuccess={fetchDashboard}
      />
    </div>
  );
}
