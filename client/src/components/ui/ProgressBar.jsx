export default function ProgressBar({
  value = 0,
  max = 100,
  tone = 'auto',
  height = 'h-2',
  className = '',
}) {
  const safeMax = max > 0 ? max : 100;
  const pct = Math.min(100, Math.max(0, (value / safeMax) * 100));

  let barColor = 'bg-[#16A34A]';
  if (tone === 'danger' || (tone === 'auto' && pct >= 100)) {
    barColor = 'bg-[#DC2626]';
  } else if (tone === 'warning' || (tone === 'auto' && pct >= 80)) {
    barColor = 'bg-[#F59E0B]';
  } else if (tone === 'brand') {
    barColor = 'bg-[#16A34A]';
  }

  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`w-full overflow-hidden rounded-full bg-slate-100 ${height} ${className}`}
    >
      <div
        className={`h-full rounded-full transition-all duration-300 ${barColor}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
