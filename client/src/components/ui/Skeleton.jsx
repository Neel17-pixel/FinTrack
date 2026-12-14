export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-lg bg-slate-200/75 ${className}`} />;
}

export function StatCardSkeleton() {
  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-card">
      <div className="flex items-start justify-between">
        <div className="space-y-2.5 flex-1">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-7 w-32" />
        </div>
        <Skeleton className="h-10 w-10 rounded-xl" />
      </div>
      <Skeleton className="mt-4 h-3 w-36" />
    </div>
  );
}

export function ChartSkeleton({ height = 'h-72' }) {
  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-card">
      <Skeleton className="h-5 w-44" />
      <Skeleton className="mt-1.5 h-3 w-64" />
      <Skeleton className={`mt-5 w-full ${height}`} />
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-card space-y-3">
      <Skeleton className="h-5 w-40 mb-4" />
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 py-2 border-b border-slate-100 last:border-0">
          <div className="flex items-center gap-3 flex-1">
            <Skeleton className="h-9 w-9 rounded-lg shrink-0" />
            <div className="space-y-1.5 flex-1 max-w-xs">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
          <Skeleton className="h-4 w-20" />
        </div>
      ))}
    </div>
  );
}
