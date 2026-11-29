import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../utils/constants';
import { getTodayISO } from '../utils/formatters';

export default function TransactionModal({ open, initialData, onClose, onSave }) {
  const isEditing = Boolean(initialData?.id);

  const [form, setForm] = useState({
    title: '',
    amount: '',
    type: 'expense',
    category: EXPENSE_CATEGORIES[0].id,
    date: getTodayISO(),
    description: '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (initialData) {
      setForm({
        title: initialData.title || '',
        amount: String(initialData.amount ?? ''),
        type: initialData.type || 'expense',
        category: initialData.category || EXPENSE_CATEGORIES[0].id,
        date: initialData.date || getTodayISO(),
        description: initialData.description || '',
      });
    } else {
      setForm({
        title: '',
        amount: '',
        type: 'expense',
        category: EXPENSE_CATEGORIES[0].id,
        date: getTodayISO(),
        description: '',
      });
    }
    setErrors({});
    setIsSubmitting(false);
  }, [open, initialData]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const categories = form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeChange = (nextType) => {
    const nextList = nextType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    const keepsCategory = nextList.some((c) => c.id === form.category);
    setForm((prev) => ({
      ...prev,
      type: nextType,
      category: keepsCategory ? prev.category : nextList[0].id,
    }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.title.trim()) {
      nextErrors.title = 'Enter a transaction title';
    } else if (form.title.trim().length > 80) {
      nextErrors.title = 'Title must be 80 characters or fewer';
    }

    const numericAmount = Number(form.amount);
    if (!form.amount || Number.isNaN(numericAmount) || numericAmount <= 0) {
      nextErrors.amount = 'Enter a positive amount';
    } else if (numericAmount > 100000000) {
      nextErrors.amount = 'Amount exceeds ledger limit';
    }

    if (!form.category) {
      nextErrors.category = 'Select a category';
    }

    if (!form.date) {
      nextErrors.date = 'Select a date';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validate()) return;
    try {
      setIsSubmitting(true);
      await onSave({
        title: form.title.trim(),
        amount: Number(form.amount),
        type: form.type,
        category: form.category,
        date: form.date,
        description: form.description.trim(),
      });
    } catch {
      // onSave or caller handles error
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
      onClick={onClose}
    >
      <div
        className="surface-panel max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-4">
          <h2 id="tx-modal-title" className="text-[16px] font-medium text-[var(--text-primary)]">
            {isEditing ? 'Edit transaction' : 'New transaction'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="focus-ring flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)] transition-colors"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 flex flex-col gap-4">
          <div>
            <span className="field-label">
              Type
            </span>
            <div className="grid grid-cols-2 gap-2 rounded-lg bg-[var(--bg-raised)] p-1">
              {['expense', 'income'].map((itemType) => {
                const active = form.type === itemType;
                return (
                  <button
                    key={itemType}
                    type="button"
                    onClick={() => handleTypeChange(itemType)}
                    className={`focus-ring h-8 rounded text-[13px] font-medium transition-colors ${
                      active
                        ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-[var(--shadow-card)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {itemType === 'expense' ? 'Expense' : 'Income'}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="tx-title"
              className="field-label"
            >
              Title
            </label>
            <input
              id="tx-title"
              type="text"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="Merchant or source"
              className="control-input h-10 w-full px-3 text-[14px]"
            />
            {errors.title && (
              <p className="mt-1 text-[12px] text-[var(--negative)]">{errors.title}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="tx-amount"
                className="field-label"
              >
                Amount
              </label>
              <input
                id="tx-amount"
                type="number"
                step="0.01"
                min="0"
                value={form.amount}
                onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
                placeholder="0.00"
                className="control-input font-mono-num h-10 w-full px-3 text-[14px]"
              />
              {errors.amount && (
                <p className="mt-1 text-[12px] text-[var(--negative)]">{errors.amount}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="tx-date"
                className="field-label"
              >
                Date
              </label>
              <input
                id="tx-date"
                type="date"
                value={form.date}
                onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                className="control-input font-mono-num h-10 w-full px-3 text-[14px]"
              />
              {errors.date && (
                <p className="mt-1 text-[12px] text-[var(--negative)]">{errors.date}</p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="tx-category"
              className="field-label"
            >
              Category
            </label>
            <select
              id="tx-category"
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              className="control-input h-10 w-full px-3 text-[14px]"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="mt-1 text-[12px] text-[var(--negative)]">{errors.category}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="tx-description"
              className="field-label"
            >
              Description
            </label>
            <textarea
              id="tx-description"
              rows={2}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Optional note for your ledger"
              className="control-input w-full resize-none px-3 py-2 text-[14px]"
            />
          </div>

          <div className="mt-2 flex items-center justify-end gap-2 border-t border-[var(--border-hairline)] pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="btn-secondary focus-ring h-9 px-4 text-[13px] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary focus-ring h-9 px-4 text-[13px] disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : isEditing ? 'Save changes' : 'Add transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
