import { ArrowRight, Receipt, Wallet } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import ChartTooltip from '../components/common/ChartTooltip';
import EmptyState from '../components/common/EmptyState';
import StatCard from '../components/common/StatCard';
import { getCategoryColor } from '../utils/constants';
import { useFinance } from '../context/FinanceContext';
import {
  formatCompactCurrency,
  formatCurrency,
  formatMonthLabel,
  formatShortDate,
  getMonthKey,
} from '../utils/formatters';

function formatDeltaLabel(deltaPct, suffix = 'vs last month') {
  if (deltaPct === null || deltaPct === undefined) return 'No prior month data';
  if (deltaPct === 0) return `Unchanged ${suffix}`;
  const sign = deltaPct > 0 ? '+' : '';
  return `${sign}${deltaPct}% ${suffix}`;
}

export default function DashboardPage({ onNavigate, onNewTransaction, onEditTransaction }) {
  const {
    transactions,
    settings,
    selectedMonth,
    totalBalance,
    monthlySummary,
    categoryBreakdown,
    monthlySeries,
    budgetProgress,
  } = useFinance();

  const currency = settings.currency;
  const monthLabel = formatMonthLabel(selectedMonth);

  const monthTransactions = transactions.filter((tx) => getMonthKey(tx.date) === selectedMonth);
  const recentTransactions = (monthTransactions.length > 0 ? monthTransactions : transactions).slice(0, 6);

  const overallBudget = budgetProgress.overall;
  const budgetBarPct = Math.min(100, Math.max(0, overallBudget.pct));

  return (
    <div className="page-enter flex flex-col gap-6">
      <section className="flex flex-col justify-between gap-4 border-b border-[var(--border-hairline)] pb-5 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <p className="page-kicker">
            {monthlySummary.transactionCount}{' '}
            {monthlySummary.transactionCount === 1 ? 'entry' : 'entries'}
          </p>
          <h2 className="page-title">{monthLabel}</h2>
          <p className="page-sub">
            Cash flow, category share, and budget standing for {monthLabel}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('transactions')}
            className="btn-secondary focus-ring inline-flex h-9 items-center gap-2 px-4 text-[13px]"
          >
            <span>Open ledger</span>
            <ArrowRight size={16} strokeWidth={1.5} />
          </button>
        </div>
      </section>

      {/* KPI Row: 4 Compact Stat Cards */}
      <section aria-label="Key financial metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total balance"
          value={formatCurrency(totalBalance, currency)}
          comparison="Cumulative net ledger position"
          comparisonTone={totalBalance >= 0 ? 'muted' : 'negative'}
          highlight
        />
        <StatCard
          label="Monthly income"
          value={formatCurrency(monthlySummary.income, currency)}
          comparison={formatDeltaLabel(monthlySummary.incomeDeltaPct)}
          comparisonTone={
            monthlySummary.incomeDeltaPct > 0
              ? 'positive'
              : monthlySummary.incomeDeltaPct < 0
                ? 'negative'
                : 'muted'
          }
        />
        <StatCard
          label="Monthly expenses"
          value={formatCurrency(monthlySummary.expenses, currency)}
          comparison={formatDeltaLabel(monthlySummary.expenseDeltaPct)}
          comparisonTone={
            monthlySummary.expenseDeltaPct > 0
              ? 'negative'
              : monthlySummary.expenseDeltaPct < 0
                ? 'positive'
                : 'muted'
          }
        />
        <StatCard
          label="Monthly savings"
          value={formatCurrency(monthlySummary.savings, currency)}
          comparison={
            monthlySummary.income > 0
              ? `${monthlySummary.savingsRate}% savings rate in ${monthLabel}`
              : `No income recorded in ${monthLabel}`
          }
          comparisonTone={
            monthlySummary.savings > 0
              ? 'positive'
              : monthlySummary.savings < 0
                ? 'negative'
                : 'muted'
          }
        />
      </section>

      {/* Primary Chart (2/3) + Category Breakdown List (1/3) */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="surface-card flex min-w-0 flex-col p-5 lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-[15px] font-medium text-[var(--text-primary)]">
                Income versus expenses
              </h3>
              <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
                Six-month cash flow ending {monthLabel}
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

          <div className="h-[300px] w-full min-w-0 overflow-hidden">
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
                  maxBarSize={28}
                />
                <Bar
                  dataKey="expenses"
                  name="Expenses"
                  fill="var(--chart-expense)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="surface-card flex min-w-0 flex-col justify-between p-5 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[15px] font-medium text-[var(--text-primary)]">
                Expense breakdown
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('analytics')}
                className="quiet-link focus-ring"
              >
                Details
              </button>
            </div>
            <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
              Share of spending in {monthLabel}
            </p>

            {categoryBreakdown.length === 0 ? (
              <div className="mt-8 py-6 text-center text-[13px] text-[var(--text-muted)]">
                No expenses recorded for {monthLabel}.
              </div>
            ) : (
              <div className="mt-4 flex flex-col gap-3">
                {categoryBreakdown.slice(0, 6).map((item, index) => {
                  const swatch = index === 0 ? 'var(--accent)' : 'var(--chart-expense)';
                  return (
                    <div key={item.category} className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-3 text-[13px]">
                        <span className="flex min-w-0 items-center gap-2 text-[var(--text-primary)]">
                          <span
                            className="inline-block h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: swatch }}
                          />
                          <span className="truncate">{item.category}</span>
                        </span>
                        <span className="font-mono-num shrink-0 text-[13px] text-[var(--text-primary)]">
                          {formatCurrency(item.amount, currency)}{' '}
                          <span className="text-[12px] text-[var(--text-muted)]">
                            ({item.percentage}%)
                          </span>
                        </span>
                      </div>
                      <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--bg-raised)]">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min(100, item.percentage)}%`,
                            backgroundColor: swatch,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-5 border-t border-[var(--border-hairline)] pt-3 text-[12px] text-[var(--text-muted)]">
            {categoryBreakdown.length > 0 ? (
              <div className="flex items-center justify-between">
                <span>Top category</span>
                <span className="font-medium text-[var(--text-primary)]">
                  {categoryBreakdown[0].category} · {categoryBreakdown[0].percentage}%
                </span>
              </div>
            ) : (
              <span>Add an expense to track category shares</span>
            )}
          </div>
        </div>
      </section>

      {/* Bottom Row: Recent Transactions (7 cols) + Monthly Budget Progress (5 cols) */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="surface-card flex min-w-0 flex-col p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-[15px] font-medium text-[var(--text-primary)]">
                Recent transactions
              </h3>
              <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
                {monthTransactions.length > 0
                  ? `Latest entries from ${monthLabel}`
                  : 'Latest ledger entries'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('transactions')}
              className="quiet-link focus-ring"
            >
              View all
            </button>
          </div>

          {recentTransactions.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title="No transactions yet"
              description="Record your first income or expense entry to populate the ledger"
              actionLabel="Add transaction"
              onAction={onNewTransaction}
            />
          ) : (
            <div className="divide-y divide-[var(--border-hairline)]">
              {recentTransactions.map((tx) => (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => onEditTransaction(tx)}
                  className="focus-ring -mx-2 flex w-full min-w-0 items-center justify-between gap-3 rounded-lg px-2 py-3 text-left transition-colors hover:bg-[var(--bg-raised)]/50"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className="inline-block h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: getCategoryColor(tx.category) }}
                    />
                    <div className="min-w-0">
                      <div className="truncate text-[14px] font-medium text-[var(--text-primary)]">
                        {tx.title}
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 text-[12px] text-[var(--text-muted)]">
                        <span>{tx.category}</span>
                        <span>·</span>
                        <span className="font-mono-num">{formatShortDate(tx.date)}</span>
                      </div>
                    </div>
                  </div>
                  <div
                    className={`font-mono-num shrink-0 text-[14px] font-medium ${
                      tx.type === 'income'
                        ? 'text-[var(--positive)]'
                        : 'text-[var(--text-primary)]'
                    }`}
                  >
                    {tx.type === 'income'
                      ? formatCurrency(tx.amount, currency, { showSign: true })
                      : `-${formatCurrency(tx.amount, currency)}`}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="surface-card flex min-w-0 flex-col justify-between p-5 lg:col-span-5">
          <div>
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h3 className="text-[15px] font-medium text-[var(--text-primary)]">
                  Monthly budget progress
                </h3>
                <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
                  Target cap for {monthLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('budgets')}
                className="quiet-link focus-ring"
              >
                Manage
              </button>
            </div>

            {overallBudget.limit <= 0 ? (
              <EmptyState
                icon={Wallet}
                title="No monthly budget set"
                description="Define a monthly spending cap to track pacing"
                actionLabel="Set budget"
                onAction={() => onNavigate('budgets')}
              />
            ) : (
              <>
                <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono-num text-[22px] font-medium text-[var(--text-primary)]">
                      {formatCurrency(overallBudget.spent, currency)}
                    </span>
                    <span className="font-mono-num text-[13px] text-[var(--text-secondary)]">
                      of {formatCurrency(overallBudget.limit, currency)}
                    </span>
                  </div>

                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-raised)]">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${budgetBarPct}%`,
                        backgroundColor:
                          overallBudget.status === 'exceeded'
                            ? 'var(--negative)'
                            : overallBudget.status === 'warning'
                              ? 'var(--warning)'
                              : 'var(--accent)',
                      }}
                    />
                  </div>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[12px]">
                    <span
                      className={
                        overallBudget.remaining < 0
                          ? 'font-medium text-[var(--negative)]'
                          : 'text-[var(--text-secondary)]'
                      }
                    >
                      {overallBudget.remaining >= 0
                        ? `${formatCurrency(overallBudget.remaining, currency)} remaining`
                        : `Exceeded by ${formatCurrency(Math.abs(overallBudget.remaining), currency)}`}
                    </span>
                    <span className="font-mono-num text-[var(--text-muted)]">
                      {overallBudget.pct}% used
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-3">
                  {budgetProgress.categories
                    .filter((c) => c.limit > 0)
                    .slice(0, 4)
                    .map((cat) => (
                      <div key={cat.category} className="flex flex-col gap-1">
                        <div className="flex items-center justify-between gap-3 text-[13px]">
                          <span className="min-w-0 truncate text-[var(--text-primary)]">{cat.category}</span>
                          <span className="font-mono-num shrink-0 text-[12px] text-[var(--text-secondary)]">
                            {formatCurrency(cat.spent, currency)} /{' '}
                            {formatCurrency(cat.limit, currency)}
                          </span>
                        </div>
                        <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--bg-raised)]">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.min(100, cat.pct)}%`,
                              backgroundColor:
                                cat.status === 'exceeded'
                                  ? 'var(--negative)'
                                  : cat.status === 'warning'
                                    ? 'var(--warning)'
                                    : 'var(--accent)',
                            }}
                          />
                        </div>
                      </div>
                    ))}
                </div>
              </>
            )}
          </div>

          {budgetProgress.exceededCount > 0 && (
            <div className="mt-4 rounded-lg border border-[var(--negative)]/25 bg-[var(--negative-soft)] px-3 py-2 text-[12px] text-[var(--negative)]">
              {budgetProgress.exceededCount}{' '}
              {budgetProgress.exceededCount === 1 ? 'category has' : 'categories have'} exceeded
              the monthly allocation.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
