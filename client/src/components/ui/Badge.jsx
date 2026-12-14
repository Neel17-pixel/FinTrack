const BADGE_VARIANTS = {
  success: 'bg-emerald-50 text-[#16A34A] border-emerald-200/80',
  danger: 'bg-red-50 text-[#DC2626] border-red-200/80',
  warning: 'bg-amber-50 text-amber-700 border-amber-200/80',
  neutral: 'bg-slate-100 text-[#475569] border-slate-200',
  info: 'bg-sky-50 text-sky-700 border-sky-200/80',
};

export default function Badge({ children, variant = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral} ${className}`}
    >
      {children}
    </span>
  );
}
