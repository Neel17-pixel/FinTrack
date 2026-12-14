import { formatCurrency } from '../../utils/formatters';

export default function ChartTooltip({ active, payload, label, currency = 'INR' }) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 shadow-lg">
      {label && <p className="mb-1.5 text-xs font-semibold text-[#111827]">{label}</p>}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-[#64748B]">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: entry.color || entry.payload?.fill || '#16A34A' }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-[#111827] tabular-nums">
              {formatCurrency(entry.value, currency)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
