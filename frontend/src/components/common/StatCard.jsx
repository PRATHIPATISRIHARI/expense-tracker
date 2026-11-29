export default function StatCard({ label, value, comparison, comparisonTone = 'muted', highlight = false }) {
  const toneColor =
    comparisonTone === 'positive'
      ? 'text-[var(--positive)]'
      : comparisonTone === 'negative'
        ? 'text-[var(--negative)]'
        : 'text-[var(--text-muted)]';

  return (
    <div className="surface-card flex flex-col justify-between p-5 min-h-[136px]">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-normal text-[var(--text-secondary)]">{label}</span>
        {highlight && (
          <span
            className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
            aria-hidden="true"
          />
        )}
      </div>

      <div className="my-auto pt-2 pb-1 text-[28px] leading-none font-medium break-words text-[var(--text-primary)] tabular-nums">
        {value}
      </div>

      <div className={`text-[12px] leading-4 min-h-[32px] flex items-center ${toneColor} tabular-nums`}>
        {comparison}
      </div>
    </div>
  );
}
