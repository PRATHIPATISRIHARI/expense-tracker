import { useEffect, useState } from 'react';
import { AlertTriangle, Check, Pencil, Wallet, X } from 'lucide-react';
import EmptyState from '../components/common/EmptyState';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, formatMonthLabel } from '../utils/formatters';

export default function BudgetsPage() {
  const {
    budgets,
    settings,
    selectedMonth,
    budgetProgress,
    updateOverallBudget,
    updateCategoryBudget,
  } = useFinance();

  const currency = settings.currency;
  const monthLabel = formatMonthLabel(selectedMonth);

  const [overallInput, setOverallInput] = useState(String(budgets.overallMonthly || ''));
  const [overallError, setOverallError] = useState('');
  const [overallSaved, setOverallSaved] = useState(false);

  const [editingCategory, setEditingCategory] = useState(null);
  const [categoryInput, setCategoryInput] = useState('');
  const [categoryError, setCategoryError] = useState('');

  useEffect(() => {
    setOverallInput(String(budgets.overallMonthly || ''));
  }, [budgets.overallMonthly]);

  const handleSaveOverall = (e) => {
    e.preventDefault();
    const numeric = Number(overallInput);
    if (overallInput === '' || Number.isNaN(numeric) || numeric < 0) {
      setOverallError('Enter a valid non-negative budget amount');
      return;
    }
    setOverallError('');
    updateOverallBudget(numeric);
    setOverallSaved(true);
    setTimeout(() => setOverallSaved(false), 1800);
  };

  const startEditCategory = (item) => {
    setEditingCategory(item.category);
    setCategoryInput(item.limit > 0 ? String(item.limit) : '');
    setCategoryError('');
  };

  const saveCategory = (categoryName) => {
    const numeric = categoryInput === '' ? 0 : Number(categoryInput);
    if (Number.isNaN(numeric) || numeric < 0) {
      setCategoryError('Enter a valid non-negative limit');
      return;
    }
    setCategoryError('');
    updateCategoryBudget(categoryName, numeric);
    setEditingCategory(null);
  };

  const overall = budgetProgress.overall;
  const hasAnyExceeded = overall.status === 'exceeded' || budgetProgress.exceededCount > 0;

  return (
    <div className="page-enter flex flex-col gap-6">
      {/* Header */}
      <section className="flex flex-col justify-between gap-2 border-b border-[var(--border-hairline)] pb-5 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-[12px] text-[var(--text-muted)]">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
            <span className="font-mono-num">{monthLabel} · Category caps</span>
          </div>
          <h2 className="mt-1.5 text-[24px] leading-[1.2] font-medium tracking-[-0.02em] text-[var(--text-primary)]">
            Budgets
          </h2>
          <p className="mt-1 text-[14px] text-[var(--text-secondary)]">
            Set monthly spending limits and monitor category pacing for {monthLabel}.
          </p>
        </div>
      </section>

      {/* Budget Exceeded Warning Banner */}
      {hasAnyExceeded && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-[var(--negative)]/30 bg-[var(--negative-soft)] px-4 py-3 text-[13px] text-[var(--negative)]"
        >
          <AlertTriangle size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" />
          <div>
            <span className="font-medium">Budget limit exceeded.</span>{' '}
            {overall.status === 'exceeded'
              ? `Overall monthly spending is ${formatCurrency(Math.abs(overall.remaining), currency)} over your ${formatCurrency(overall.limit, currency)} target. `
              : ''}
            {budgetProgress.exceededCount > 0
              ? `${budgetProgress.exceededCount} ${budgetProgress.exceededCount === 1 ? 'category is' : 'categories are'} currently over budget.`
              : ''}
          </div>
        </div>
      )}

      {/* Overall Monthly Budget Card */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="surface-card p-5 lg:col-span-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-[15px] font-medium text-[var(--text-primary)]">
                Monthly budget overview
              </h3>
              <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
                Combined spending against your {monthLabel} limit
              </p>
            </div>
            <span
              className={`font-mono-num rounded-md px-2 py-0.5 text-[12px] font-medium ${
                overall.status === 'exceeded'
                  ? 'bg-[var(--negative-soft)] text-[var(--negative)]'
                  : overall.status === 'warning'
                    ? 'bg-[var(--warning-soft)] text-[var(--warning)]'
                    : 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
              }`}
            >
              {overall.limit > 0 ? `${overall.pct}% used` : 'Unset'}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <div className="text-[12px] text-[var(--text-muted)]">Spent in {monthLabel}</div>
              <div className="font-mono-num mt-1 text-[22px] font-medium text-[var(--text-primary)]">
                {formatCurrency(overall.spent, currency)}
              </div>
            </div>
            <div>
              <div className="text-[12px] text-[var(--text-muted)]">Monthly limit</div>
              <div className="font-mono-num mt-1 text-[22px] font-medium text-[var(--text-primary)]">
                {formatCurrency(overall.limit, currency)}
              </div>
            </div>
            <div>
              <div className="text-[12px] text-[var(--text-muted)]">
                {overall.remaining >= 0 ? 'Remaining budget' : 'Over budget'}
              </div>
              <div
                className={`font-mono-num mt-1 text-[22px] font-medium ${
                  overall.remaining >= 0 ? 'text-[var(--positive)]' : 'text-[var(--negative)]'
                }`}
              >
                {formatCurrency(Math.abs(overall.remaining), currency)}
              </div>
            </div>
          </div>

          <div className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-raised)]">
            <div
              className="h-full rounded-full"
              style={{
                width: `${Math.min(100, Math.max(0, overall.pct))}%`,
                backgroundColor:
                  overall.status === 'exceeded'
                    ? 'var(--negative)'
                    : overall.status === 'warning'
                      ? 'var(--warning)'
                      : 'var(--accent)',
              }}
            />
          </div>
        </div>

        <form onSubmit={handleSaveOverall} className="surface-card flex flex-col justify-between p-5 lg:col-span-5">
          <div>
            <h3 className="text-[15px] font-medium text-[var(--text-primary)]">
              Adjust monthly target
            </h3>
            <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
              Update your overall monthly spending cap
            </p>

            <div className="mt-4">
              <label
                htmlFor="overall-budget-input"
                className="mb-1.5 block text-[13px] font-medium text-[var(--text-secondary)]"
              >
                Monthly cap ({currency})
              </label>
              <input
                id="overall-budget-input"
                type="number"
                min="0"
                step="10"
                value={overallInput}
                onChange={(e) => setOverallInput(e.target.value)}
                className="control-input font-mono-num h-10 w-full px-3 text-[14px]"
              />
              {overallError && (
                <p className="mt-1 text-[12px] text-[var(--negative)]">{overallError}</p>
              )}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <span className="text-[12px] text-[var(--positive)]">
              {overallSaved ? 'Monthly cap updated' : ''}
            </span>
            <button
              type="submit"
              className="btn-primary focus-ring h-9 px-4 text-[13px]"
            >
              Save monthly budget
            </button>
          </div>
        </form>
      </section>

      {/* Category Budgets Grid */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-[15px] font-medium text-[var(--text-primary)]">
            Category budgets
          </h3>
          <span className="text-[12px] text-[var(--text-muted)]">
            Click edit on any category to change its monthly limit
          </span>
        </div>

        {budgetProgress.categories.length === 0 ? (
          <EmptyState
            icon={Wallet}
            title="No categories configured"
            description="Add an expense transaction or configure category limits to track spending."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {budgetProgress.categories.map((cat) => {
              const isEditing = editingCategory === cat.category;
              const barColor =
                cat.status === 'exceeded'
                  ? 'var(--negative)'
                  : cat.status === 'warning'
                    ? 'var(--warning)'
                    : 'var(--accent)';

              return (
                <div key={cat.category} className="surface-card flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="inline-block h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                        <h4 className="text-[15px] font-medium text-[var(--text-primary)]">
                          {cat.category}
                        </h4>
                      </div>

                      {!isEditing ? (
                        <button
                          type="button"
                          onClick={() => startEditCategory(cat)}
                          aria-label={`Edit ${cat.category} budget`}
                          className="focus-ring inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[12px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)] transition-colors"
                        >
                          <Pencil size={13} strokeWidth={1.5} />
                          <span>Edit</span>
                        </button>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min="0"
                            step="10"
                            autoFocus
                            aria-label={`${cat.category} budget limit`}
                            value={categoryInput}
                            onChange={(e) => setCategoryInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                saveCategory(cat.category);
                              } else if (e.key === 'Escape') {
                                setEditingCategory(null);
                                setCategoryError('');
                              }
                            }}
                            className="control-input font-mono-num h-8 w-24 px-2 text-[13px]"
                          />
                          <button
                            type="button"
                            onClick={() => saveCategory(cat.category)}
                            aria-label={`Save ${cat.category} budget`}
                            className="btn-primary focus-ring flex h-8 w-8 items-center justify-center"
                          >
                            <Check size={14} strokeWidth={1.5} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCategory(null);
                              setCategoryError('');
                            }}
                            aria-label={`Cancel editing ${cat.category} budget`}
                            className="btn-secondary focus-ring flex h-8 w-8 items-center justify-center"
                          >
                            <X size={14} strokeWidth={1.5} />
                          </button>
                        </div>
                      )}
                    </div>

                    {isEditing && categoryError && (
                      <p className="mt-1 text-[12px] text-[var(--negative)]">{categoryError}</p>
                    )}

                    <div className="mt-3 flex items-baseline justify-between gap-2">
                      <span className="font-mono-num text-[18px] font-medium text-[var(--text-primary)]">
                        {formatCurrency(cat.spent, currency)}
                      </span>
                      <span className="font-mono-num text-[13px] text-[var(--text-secondary)]">
                        {cat.limit > 0
                          ? `of ${formatCurrency(cat.limit, currency)}`
                          : 'No limit set'}
                      </span>
                    </div>

                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-raised)]">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${cat.limit > 0 ? Math.min(100, cat.pct) : 0}%`,
                          backgroundColor: barColor,
                        }}
                      />
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-[12px]">
                    {cat.limit <= 0 ? (
                      <span className="text-[var(--text-muted)]">Set a limit to monitor pacing</span>
                    ) : cat.status === 'exceeded' ? (
                      <span className="font-medium text-[var(--negative)]">
                        Budget exceeded by {formatCurrency(Math.abs(cat.remaining), currency)}
                      </span>
                    ) : (
                      <span className="text-[var(--text-secondary)]">
                        {formatCurrency(cat.remaining, currency)} remaining
                      </span>
                    )}

                    {cat.limit > 0 && (
                      <span className="font-mono-num text-[var(--text-muted)]">{cat.pct}%</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
