import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-[#16A34A] text-white hover:bg-[#15803D] focus-visible:ring-[#16A34A] shadow-sm border border-transparent',
  secondary:
    'bg-[#F1F5F9] text-[#111827] hover:bg-slate-200 focus-visible:ring-slate-400 border border-transparent',
  outline:
    'bg-white text-[#111827] hover:bg-[#F8FAFC] border border-[#E2E8F0] focus-visible:ring-slate-300 shadow-sm',
  danger:
    'bg-[#DC2626] text-white hover:bg-red-700 focus-visible:ring-[#DC2626] shadow-sm border border-transparent',
  ghost:
    'bg-transparent text-[#64748B] hover:bg-slate-100 hover:text-[#111827] border border-transparent',
};

const SIZES = {
  sm: 'h-8 px-3 text-xs font-medium rounded-lg gap-1.5',
  md: 'h-10 px-4 text-sm font-medium rounded-lg gap-2',
  lg: 'h-11 px-5 text-sm font-semibold rounded-xl gap-2',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  type = 'button',
  className = '',
  ...props
}) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin shrink-0" />}
      {children}
    </button>
  );
}
