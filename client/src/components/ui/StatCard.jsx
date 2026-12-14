import { ArrowDownRight, ArrowUpRight } from 'lucide-react';

const TONE_MAP = {
  green: 'bg-emerald-50 text-[#16A34A] border-emerald-100',
  red: 'bg-red-50 text-[#DC2626] border-red-100',
  amber: 'bg-amber-50 text-[#F59E0B] border-amber-100',
  slate: 'bg-slate-100 text-[#64748B] border-slate-200',
};

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'green',
  trend,
  valueClassName = '',
}) {
  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-card transition-shadow hover:shadow-card-hover">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">{title}</p>
          <p
            className={`mt-2 truncate text-2xl font-bold tracking-tight text-[#111827] tabular-nums ${valueClassName}`}
          >
            {value}
          </p>
        </div>
        {Icon && (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${TONE_MAP[tone] || TONE_MAP.green}`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>

      {(subtitle || trend !== undefined) && (
        <div className="mt-3 flex items-center gap-2 text-xs">
          {trend !== undefined && trend !== null && (
            <span
              className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-medium tabular-nums ${
                trend >= 0
                  ? 'bg-emerald-50 text-[#16A34A]'
                  : 'bg-red-50 text-[#DC2626]'
              }`}
            >
              {trend >= 0 ? (
                <ArrowUpRight className="h-3.5 w-3.5" />
              ) : (
                <ArrowDownRight className="h-3.5 w-3.5" />
              )}
              {Math.abs(trend).toFixed(1)}%
            </span>
          )}
          {subtitle && <span className="truncate text-[#64748B]">{subtitle}</span>}
        </div>
      )}
    </div>
  );
}
