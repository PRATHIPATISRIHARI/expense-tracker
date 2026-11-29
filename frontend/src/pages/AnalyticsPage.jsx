import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import ChartTooltip from '../components/common/ChartTooltip';
import EmptyState from '../components/common/EmptyState';
import StatCard from '../components/common/StatCard';
import { useFinance } from '../context/FinanceContext';
import {
  formatCompactCurrency,
  formatCurrency,
  formatMonthLabel,
} from '../utils/formatters';

export default function AnalyticsPage({ onNewTransaction }) {
  const {
    transactions,
    settings,
    selectedMonth,
    monthlySummary,
    categoryBreakdown,
    monthlySeries,
  } = useFinance();

  const currency = settings.currency;
  const monthLabel = formatMonthLabel(selectedMonth);
  const highestCategory = categoryBreakdown[0] || null;

  const avgMonthlyExpenses =
    monthlySeries.length > 0
      ? monthlySeries.reduce((acc, m) => acc + m.expenses, 0) / monthlySeries.length
      : 0;

  const totalSixMonthSavings = monthlySeries.reduce((acc, m) => acc + m.savings, 0);

  if (transactions.length === 0) {
    return (
      <div className="page-enter">
        <EmptyState
          icon={BarChart3}
          title="No analytics data available"
          description="Add transactions to generate spending trends, category shares, and savings reports"
          actionLabel="Add transaction"
          onAction={onNewTransaction}
        />
      </div>
    );
  }

  return (
    <div className="page-enter flex flex-col gap-6">
      {/* Header Summary */}
      <section className="flex flex-col justify-between gap-4 border-b border-[var(--border-hairline)] pb-5 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <p className="page-kicker">6-month window</p>
          <h2 className="page-title">Ending {monthLabel}</h2>
          <p className="page-sub">
            Expenses, category share, and savings through {monthLabel}
          </p>
        </div>
      </section>

      {/* Top Metrics + Highest Spending Category Spotlight */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Highest spending category"
          value={highestCategory ? highestCategory.category : 'None'}
          comparison={
            highestCategory
              ? `${formatCurrency(highestCategory.amount, currency)} (${highestCategory.percentage}% of ${monthLabel})`
              : `No expenses in ${monthLabel}`
          }
          highlight
        />
        <StatCard
          label="6-month average spend"
          value={formatCurrency(avgMonthlyExpenses, currency)}
          comparison="Mean monthly outflow across window"
        />
        <StatCard
          label="Monthly savings"
          value={formatCurrency(monthlySummary.savings, currency)}
          comparison={
            monthlySummary.income > 0
              ? `${monthlySummary.savingsRate}% of ${monthLabel} income retained`
              : `No income logged in ${monthLabel}`
          }
          comparisonTone={monthlySummary.savings >= 0 ? 'positive' : 'negative'}
        />
        <StatCard
          label="6-month net savings"
          value={formatCurrency(totalSixMonthSavings, currency)}
          comparison="Cumulative surplus over 6 months"
          comparisonTone={totalSixMonthSavings >= 0 ? 'positive' : 'negative'}
        />
      </section>

      {/* Row 1: Monthly Spending Trend (Area) + Income vs Expenses (Bar) */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="surface-card min-w-0 p-5 lg:col-span-6">
          <div className="mb-4">
            <h3 className="text-[15px] font-medium text-[var(--text-primary)]">
              Monthly spending trend
            </h3>
            <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
              Total expenses per month over the last six months
            </p>
          </div>
          <div className="h-[280px] w-full min-w-0 overflow-hidden">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlySeries} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="spendAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--text-primary)" stopOpacity={0.14} />
                    <stop offset="95%" stopColor="var(--text-primary)" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'var(--text-muted)', fontSize: 12, fontFamily: 'var(--font-mono)' }}
                  dy={8}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  width={64}
                  tickFormatter={(v) => formatCompactCurrency(v, currency)}
                  tick={{ fill: 'var(--text-muted)', fontSize: 12, fontFamily: 'var(--font-mono)' }}
                />
                <Tooltip content={<ChartTooltip currency={currency} />} />
                <Area
                  type="monotone"
                  dataKey="expenses"
                  name="Expenses"
                  stroke="var(--text-primary)"
                  strokeWidth={2}
                  fill="url(#spendAreaGrad)"
                  dot={{ r: 3, fill: 'var(--bg-card)', stroke: 'var(--text-primary)', strokeWidth: 2 }}
                  activeDot={{ r: 5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="surface-card min-w-0 p-5 lg:col-span-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-[15px] font-medium text-[var(--text-primary)]">
                Income versus expenses
              </h3>
              <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
                Monthly inflow compared with total outflow
              </p>
            </div>
            <div className="flex items-center gap-4 text-[12px] text-[var(--text-secondary)]">
              <span className="flex items-center gap-2">
                <span className="inline-block h-2 w-2 rounded-sm bg-[var(--chart-income)]" />
                Income
              </span>
              <span className="flex items-center gap-2">
                <span className="inline-block h-2 w-2 rounded-sm bg-[var(--chart-expense)]" />
                Expenses
              </span>
            </div>
          </div>
          <div className="h-[280px] w-full min-w-0 overflow-hidden">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlySeries}
                margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                barGap={6}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'var(--text-muted)', fontSize: 12, fontFamily: 'var(--font-mono)' }}
                  dy={8}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  width={64}
                  tickFormatter={(v) => formatCompactCurrency(v, currency)}
                  tick={{ fill: 'var(--text-muted)', fontSize: 12, fontFamily: 'var(--font-mono)' }}
                />
                <Tooltip
                  cursor={{ fill: 'var(--bg-raised)', opacity: 0.5 }}
                  content={<ChartTooltip currency={currency} />}
                />
                <Bar
                  dataKey="income"
                  name="Income"
                  fill="var(--chart-income)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={26}
                />
                <Bar
                  dataKey="expenses"
                  name="Expenses"
                  fill="var(--chart-expense)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={26}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Row 2: Category-wise Breakdown (7 cols) + Savings Overview (5 cols) */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="surface-card p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-[15px] font-medium text-[var(--text-primary)]">
                Category-wise expense breakdown
              </h3>
              <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
                Spending distribution for {monthLabel}
              </p>
            </div>
          </div>

          {categoryBreakdown.length === 0 ? (
            <div className="py-16 text-center text-[13px] text-[var(--text-muted)]">
              No expense entries recorded for {monthLabel}.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
              <div className="h-[260px] md:col-span-7">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={categoryBreakdown}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--chart-grid)" />
                    <XAxis
                      type="number"
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => formatCompactCurrency(v, currency)}
                      tick={{ fill: 'var(--text-muted)', fontSize: 12, fontFamily: 'var(--font-mono)' }}
                    />
                    <YAxis
                      type="category"
                      dataKey="category"
                      axisLine={false}
                      tickLine={false}
                      width={96}
                      tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                    />
                    <Tooltip
                      cursor={{ fill: 'var(--bg-raised)', opacity: 0.4 }}
                      content={<ChartTooltip currency={currency} />}
                    />
                    <Bar dataKey="amount" name="Spent" radius={[0, 4, 4, 0]} maxBarSize={20}>
                      {categoryBreakdown.map((entry, idx) => (
                        <Cell
                          key={entry.category}
                          fill={idx === 0 ? 'var(--accent)' : 'var(--chart-expense)'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="flex flex-col justify-center divide-y divide-[var(--border-hairline)] md:col-span-5">
                {categoryBreakdown.map((item, index) => (
                  <div
                    key={item.category}
                    className="flex items-center justify-between py-2.5 text-[13px]"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 font-medium text-[var(--text-primary)]">
                        <span
                          className="inline-block h-2 w-2 rounded-full"
                          style={{
                            backgroundColor:
                              index === 0 ? 'var(--accent)' : 'var(--chart-expense)',
                          }}
                        />
                        <span className="truncate">{item.category}</span>
                      </div>
                      <div className="pl-4 text-[12px] text-[var(--text-muted)]">
                        {item.count} {item.count === 1 ? 'entry' : 'entries'} · {item.percentage}%
                      </div>
                    </div>
                    <div className="font-mono-num font-medium text-[var(--text-primary)]">
                      {formatCurrency(item.amount, currency)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="surface-card p-5 lg:col-span-5">
          <div className="mb-4">
            <h3 className="text-[15px] font-medium text-[var(--text-primary)]">
              Savings overview
            </h3>
            <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
              Net monthly surplus (income minus expenses)
            </p>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlySeries} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'var(--text-muted)', fontSize: 12, fontFamily: 'var(--font-mono)' }}
                  dy={8}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  width={64}
                  tickFormatter={(v) => formatCompactCurrency(v, currency)}
                  tick={{ fill: 'var(--text-muted)', fontSize: 12, fontFamily: 'var(--font-mono)' }}
                />
                <Tooltip
                  cursor={{ fill: 'var(--bg-raised)', opacity: 0.5 }}
                  content={<ChartTooltip currency={currency} />}
                />
                <Bar dataKey="savings" name="Net savings" radius={[4, 4, 0, 0]} maxBarSize={28}>
                  {monthlySeries.map((entry) => (
                    <Cell
                      key={entry.monthKey}
                      fill={entry.savings >= 0 ? 'var(--accent)' : 'var(--negative)'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
}
