import { useMemo, useState } from 'react';
import { Download, Pencil, Receipt, Search, Trash2, X } from 'lucide-react';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import { ALL_CATEGORIES, getCategoryColor } from '../utils/constants';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, formatDate } from '../utils/formatters';
import { exportTransactionsToCsv } from '../utils/csvExport';

export default function TransactionsPage({ onNewTransaction, onEditTransaction }) {
  const { transactions, settings, deleteTransaction } = useFinance();
  const currency = settings.currency;

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    typeFilter !== 'all' ||
    categoryFilter !== 'all' ||
    dateFrom !== '' ||
    dateTo !== '';

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
      if (dateFrom && tx.date < dateFrom) return false;
      if (dateTo && tx.date > dateTo) return false;
      if (q) {
        const hay = `${tx.title} ${tx.description || ''} ${tx.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [transactions, searchQuery, typeFilter, categoryFilter, dateFrom, dateTo]);

  const totals = useMemo(() => {
    let inflow = 0;
    let outflow = 0;
    for (const tx of filtered) {
      if (tx.type === 'income') inflow += tx.amount;
      else outflow += tx.amount;
    }
    return {
      inflow,
      outflow,
      net: inflow - outflow,
    };
  }, [filtered]);

  const clearFilters = () => {
    setSearchQuery('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setDateFrom('');
    setDateTo('');
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteTransaction(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <div className="page-enter flex flex-col gap-6">
      {/* Header */}
      <section className="border-b border-[var(--border-hairline)] pb-5">
        <div className="flex items-center gap-2 text-[12px] text-[var(--text-muted)]">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
          <span className="font-mono-num">{transactions.length} total ledger entries</span>
        </div>
        <h2 className="mt-1.5 text-[24px] leading-[1.2] font-medium tracking-[-0.02em] text-[var(--text-primary)]">
          Transactions
        </h2>
        <p className="mt-1 text-[14px] text-[var(--text-secondary)]">
          Search, filter, edit, and reconcile all income and expense entries.
        </p>
      </section>

      {/* Filter Bar */}
      <section className="surface-card p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          {/* Search */}
          <div className="relative sm:col-span-2 lg:col-span-4">
            <Search
              size={16}
              strokeWidth={1.5}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--text-muted)]"
            />
            <input
              type="text"
              aria-label="Search transactions"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search"
              className="control-input h-9 w-full pl-9 pr-3 text-[13px]"
            />
          </div>

          {/* Type filter */}
          <div className="lg:col-span-2">
            <select
              aria-label="Filter by transaction type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="control-input h-9 w-full px-3 text-[13px]"
            >
              <option value="all">All types</option>
              <option value="expense">Expenses</option>
              <option value="income">Income</option>
            </select>
          </div>

          {/* Category filter */}
          <div className="lg:col-span-2">
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="control-input h-9 w-full px-3 text-[13px]"
            >
              <option value="all">All categories</option>
              {ALL_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          {/* Date From */}
          <div className="lg:col-span-2">
            <input
              type="date"
              aria-label="Filter from date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="control-input font-mono-num h-9 w-full px-3 text-[13px]"
            />
          </div>

          {/* Date To */}
          <div className="lg:col-span-2">
            <input
              type="date"
              aria-label="Filter to date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="control-input font-mono-num h-9 w-full px-3 text-[13px]"
            />
          </div>
        </div>

        {/* Summary & Clear row */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-3 text-[12px]">
          <div className="flex flex-wrap items-center gap-4 text-[var(--text-secondary)]">
            <span className="font-mono-num">
              Showing {filtered.length} {filtered.length === 1 ? 'entry' : 'entries'}
            </span>
            <span className="font-mono-num text-[var(--positive)]">
              Inflow {formatCurrency(totals.inflow, currency)}
            </span>
            <span className="font-mono-num text-[var(--text-primary)]">
              Outflow {formatCurrency(totals.outflow, currency)}
            </span>
            <span
              className={`font-mono-num font-medium ${
                totals.net >= 0 ? 'text-[var(--positive)]' : 'text-[var(--negative)]'
              }`}
            >
              Net {formatCurrency(totals.net, currency, { showSign: true })}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {filtered.length > 0 && (
              <button
                type="button"
                onClick={() => exportTransactionsToCsv(filtered)}
                className="focus-ring inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-card)] px-2.5 py-1 text-[12px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-colors"
                title="Export filtered records as CSV"
              >
                <Download size={13} strokeWidth={1.5} />
                <span>Export CSV</span>
              </button>
            )}
            {hasActiveFilters && filtered.length > 0 && (
              <button
                type="button"
                onClick={clearFilters}
                className="focus-ring inline-flex items-center gap-1 rounded px-2 py-1 text-[12px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)] transition-colors"
              >
                <X size={14} strokeWidth={1.5} />
                <span>Clear filters</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Transaction History Table / Empty States */}
      {transactions.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No transactions recorded"
          description="Your ledger is empty. Add your first income or expense transaction to get started."
          actionLabel="Add transaction"
          onAction={onNewTransaction}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching transactions"
          description="Try widening your date range, changing the category filter, or clearing your search."
          actionLabel="Clear filters"
          onAction={clearFilters}
        />
      ) : (
        <section className="surface-card overflow-hidden">
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-page)]/60 text-[12px] font-medium text-[var(--text-secondary)]">
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Title</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 text-right font-medium">Amount</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {filtered.map((tx) => (
                  <tr
                    key={tx.id}
                    className="hover:bg-[var(--bg-raised)]/45 transition-colors"
                  >
                    <td className="font-mono-num whitespace-nowrap px-4 py-3.5 text-[13px] text-[var(--text-secondary)]">
                      {formatDate(tx.date)}
                    </td>
                    <td className="max-w-[260px] px-4 py-3.5">
                      <div className="truncate text-[14px] font-medium text-[var(--text-primary)]">
                        {tx.title}
                      </div>
                      {tx.description && (
                        <div className="mt-0.5 truncate text-[12px] text-[var(--text-muted)]">
                          {tx.description}
                        </div>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-[13px] text-[var(--text-primary)]">
                      <span className="inline-flex items-center gap-2">
                        <span
                          className="inline-block h-2 w-2 rounded-full"
                          style={{ backgroundColor: getCategoryColor(tx.category) }}
                        />
                        {tx.category}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-[13px] text-[var(--text-secondary)]">
                      {tx.type === 'income' ? 'Income' : 'Expense'}
                    </td>
                    <td
                      className={`font-mono-num whitespace-nowrap px-4 py-3.5 text-right text-[14px] font-medium ${
                        tx.type === 'income'
                          ? 'text-[var(--positive)]'
                          : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {tx.type === 'income'
                        ? formatCurrency(tx.amount, currency, { showSign: true })
                        : `-${formatCurrency(tx.amount, currency)}`}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onEditTransaction(tx)}
                          aria-label={`Edit ${tx.title}`}
                          className="focus-ring flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)] transition-colors"
                        >
                          <Pencil size={15} strokeWidth={1.5} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(tx)}
                          aria-label={`Delete ${tx.title}`}
                          className="focus-ring flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--negative-soft)] hover:text-[var(--negative)] transition-colors"
                        >
                          <Trash2 size={15} strokeWidth={1.5} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked List */}
          <div className="divide-y divide-[var(--border-hairline)] md:hidden">
            {filtered.map((tx) => (
              <div key={tx.id} className="flex items-start justify-between gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-block h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: getCategoryColor(tx.category) }}
                    />
                    <span className="truncate text-[14px] font-medium text-[var(--text-primary)]">
                      {tx.title}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[12px] text-[var(--text-muted)]">
                    <span>{tx.category}</span>
                    <span>·</span>
                    <span className="font-mono-num">{formatDate(tx.date)}</span>
                  </div>
                  {tx.description && (
                    <p className="mt-1 truncate text-[12px] text-[var(--text-secondary)]">
                      {tx.description}
                    </p>
                  )}
                </div>

                <div className="flex flex-col items-end gap-2">
                  <span
                    className={`font-mono-num text-[14px] font-medium ${
                      tx.type === 'income'
                        ? 'text-[var(--positive)]'
                        : 'text-[var(--text-primary)]'
                    }`}
                  >
                    {tx.type === 'income'
                      ? formatCurrency(tx.amount, currency, { showSign: true })
                      : `-${formatCurrency(tx.amount, currency)}`}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEditTransaction(tx)}
                      aria-label={`Edit ${tx.title}`}
                      className="focus-ring flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]"
                    >
                      <Pencil size={15} strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(tx)}
                      aria-label={`Delete ${tx.title}`}
                      className="focus-ring flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--negative-soft)] hover:text-[var(--negative)]"
                    >
                      <Trash2 size={15} strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete transaction"
        message={
          deleteTarget
            ? `Remove "${deleteTarget.title}" (${formatCurrency(deleteTarget.amount, currency)}) from your ledger? This updates your dashboard balances immediately.`
            : ''
        }
        confirmLabel="Delete transaction"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
