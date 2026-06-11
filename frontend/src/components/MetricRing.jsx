export function MetricRing({ label, value, goal, color, unit = '' }) {
  const safeGoal = goal || 1;
  const rawPercentage = Math.round((Number(value || 0) / safeGoal) * 100);
  const percentage = Math.min(100, rawPercentage);
  const remaining = Math.round((goal || 0) - Number(value || 0));
  const remainingLabel = remaining >= 0 ? `${remaining}${unit ? ` ${unit}` : ''} left` : `${Math.abs(remaining)}${unit ? ` ${unit}` : ''} over`;

  return (
    <div className="rounded-3xl border border-line bg-panel p-4 text-nord6">
      <div className="mb-3 flex items-center justify-between text-sm text-nord4">
        <span>{label}</span>
        <span>{rawPercentage}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-panel-3">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${percentage}%` }} />
      </div>
      <div className="mt-3 text-xl font-semibold">{Math.round(value)} / {goal}{unit ? ` ${unit}` : ''}</div>
      <div className={`mt-1 text-xs ${remaining >= 0 ? 'text-nord4/60' : 'text-rose'}`}>{remainingLabel}</div>
    </div>
  );
}
