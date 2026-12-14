import { useCallback, useEffect, useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Percent,
  BarChart3,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  AreaChart,
  Area,
  Legend,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api, { getErrorMessage } from '../api/axios';
import { CATEGORY_COLORS } from '../constants/finance';
import { formatCurrency } from '../utils/formatters';
import StatCard from '../components/ui/StatCard';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import EmptyState from '../components/ui/EmptyState';
import { StatCardSkeleton, ChartSkeleton } from '../components/ui/Skeleton';
import ChartTooltip from '../components/charts/ChartTooltip';

export default function ReportsPage() {
  const { currency } = useAuth();
  const toast = useToast();

  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const years = [currentYear - 2, currentYear - 1, currentYear, currentYear + 1];

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const params = { year };
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const { data } = await api.get('/reports', { params });
      setReport(data);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load financial reports.'));
    } finally {
      setLoading(false);
    }
  }, [year, startDate, endDate, toast]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  if (loading && !report) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
        <ChartSkeleton height="h-80" />
        <ChartSkeleton height="h-72" />
      </div>
    );
  }

  const overview = report?.overview || {
    totalIncome: 0,
    totalExpenses: 0,
    netSavings: 0,
    savingsRate: 0,
  };
  const monthlySeries = report?.monthlyComparison || [];
  const categoryBreakdown = report?.categoryBreakdown || [];
  const hasData = overview.totalIncome > 0 || overview.totalExpenses > 0;

  return (
    <div className="space-y-6">
      {/* Filters Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-[#64748B]">
          Annual cashflow, monthly comparisons, savings velocity, and category spend distribution.
        </p>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Select report year"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm font-medium text-[#111827] focus:border-[#16A34A] focus:outline-none"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y} Overview
              </option>
            ))}
          </select>

          <input
            type="date"
            aria-label="Category filter start date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-medium text-[#111827] focus:border-[#16A34A] focus:outline-none"
          />
          <input
            type="date"
            aria-label="Category filter end date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-medium text-[#111827] focus:border-[#16A34A] focus:outline-none"
          />
          {(startDate || endDate) && (
            <button
              type="button"
              onClick={() => {
                setStartDate('');
                setEndDate('');
              }}
              className="text-xs font-medium text-[#16A34A] hover:underline"
            >
              Clear dates
            </button>
          )}
        </div>
      </div>

      {/* Yearly Overview Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title={`${year} Total Income`}
          value={formatCurrency(overview.totalIncome, currency)}
          subtitle="Filtered period total"
          icon={TrendingUp}
          tone="green"
          valueClassName="text-[#16A34A]"
        />
        <StatCard
          title={`${year} Total Expenses`}
          value={formatCurrency(overview.totalExpenses, currency)}
          subtitle="Filtered period total"
          icon={TrendingDown}
          tone="red"
        />
        <StatCard
          title="Net Savings"
          value={formatCurrency(overview.netSavings, currency)}
          subtitle="Income minus expenses"
          icon={PiggyBank}
          tone={overview.netSavings >= 0 ? 'green' : 'red'}
        />
        <StatCard
          title="Savings Rate"
          value={`${overview.savingsRate.toFixed(1)}%`}
          subtitle="Share of income saved"
          icon={Percent}
          tone={overview.savingsRate >= 20 ? 'green' : 'amber'}
        />
      </div>

      {!hasData ? (
        <EmptyState
          icon={BarChart3}
          title={`No financial data for ${year}`}
          description="Add income or expense transactions to generate annual analytics and category spending reports."
        />
      ) : (
        <>
          {/* Monthly Comparison Bar Chart */}
          <Card>
            <CardHeader>
              <CardTitle subtitle={`Month-by-month income vs expenses in ${year}`}>
                Monthly Comparison
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlySeries} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="month"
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
                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '12px' }} />
                    <Bar
                      dataKey="income"
                      name="Income"
                      fill="#16A34A"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={28}
                    />
                    <Bar
                      dataKey="expense"
                      name="Expenses"
                      fill="#DC2626"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={28}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            {/* Savings Trend Chart */}
            <Card className="xl:col-span-7">
              <CardHeader>
                <CardTitle subtitle={`Net monthly savings trajectory in ${year}`}>
                  Savings Trends
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={monthlySeries}
                      margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="savingsFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#16A34A" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="#16A34A" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis
                        dataKey="month"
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
                      <Area
                        type="monotone"
                        dataKey="savings"
                        name="Net Savings"
                        stroke="#16A34A"
                        strokeWidth={2.5}
                        fill="url(#savingsFill)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Category-wise Spending Breakdown */}
            <Card className="xl:col-span-5">
              <CardHeader>
                <CardTitle subtitle="Distribution across expense categories">
                  Category-wise Spending
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3.5">
                {categoryBreakdown.length === 0 ? (
                  <p className="py-12 text-center text-sm text-[#64748B]">
                    No expenses in the selected period.
                  </p>
                ) : (
                  categoryBreakdown.map((item) => {
                    const share =
                      overview.totalExpenses > 0
                        ? (item.amount / overview.totalExpenses) * 100
                        : 0;
                    const color = CATEGORY_COLORS[item.category] || '#64748B';
                    return (
                      <div key={item.category} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: color }}
                            />
                            <span className="font-medium text-[#111827]">{item.category}</span>
                            <span className="text-[#64748B]">({item.count} txns)</span>
                          </div>
                          <div className="flex items-center gap-2 tabular-nums">
                            <span className="text-[#64748B]">{share.toFixed(1)}%</span>
                            <span className="font-semibold text-[#111827]">
                              {formatCurrency(item.amount, currency)}
                            </span>
                          </div>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${Math.min(100, share)}%`, backgroundColor: color }}
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
