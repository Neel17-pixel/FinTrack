export function Card({ children, className = '', ...props }) {
  return (
    <div
      className={`rounded-xl border border-[#E2E8F0] bg-white shadow-card ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '', action }) {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-5 py-4 ${className}`}
    >
      <div className="min-w-0 flex-1">{children}</div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function CardTitle({ children, subtitle, className = '' }) {
  return (
    <div className={className}>
      <h3 className="text-base font-semibold text-[#111827] leading-snug">{children}</h3>
      {subtitle && <p className="mt-0.5 text-xs text-[#64748B]">{subtitle}</p>}
    </div>
  );
}

export function CardContent({ children, className = '' }) {
  return <div className={`p-5 ${className}`}>{children}</div>;
}
