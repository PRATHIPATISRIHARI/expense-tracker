import { formatCurrency } from '../../utils/formatters';

export default function ChartTooltip({ active, payload, label, currency }) {
  if (!active || !payload || payload.length === 0) return null;

  const fullLabel = payload[0]?.payload?.fullLabel || label;

  return (
    <div className="surface-card px-3 py-2 shadow-[var(--shadow-popover)]">
      <div className="mb-2 text-[12px] font-medium text-[var(--text-primary)]">
        {fullLabel}
      </div>
      <div className="flex flex-col gap-1">
        {payload.map((entry) => (
          <div
            key={entry.dataKey || entry.name}
            className="flex items-center justify-between gap-4 text-[12px]"
          >
            <span className="flex items-center gap-2 text-[var(--text-secondary)]">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="font-mono-num font-medium text-[var(--text-primary)]">
              {formatCurrency(entry.value, currency)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
