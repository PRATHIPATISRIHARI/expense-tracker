export default function EmptyState({ icon: Icon, title, description, actionLabel, onAction }) {
  return (
    <div className="surface-card flex flex-col items-center justify-center px-6 py-12 text-center">
      {Icon && (
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--bg-raised)] text-[var(--text-muted)]">
          <Icon size={16} strokeWidth={1.5} />
        </div>
      )}
      <h3 className="text-[15px] font-medium text-[var(--text-primary)]">{title}</h3>
      <p className="mt-1 max-w-sm text-[13px] text-[var(--text-secondary)]">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="btn-primary focus-ring mt-4 inline-flex h-9 items-center px-4 text-[13px]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
