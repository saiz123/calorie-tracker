import { Activity, BedDouble, Flame, Footprints, HeartPulse, Watch } from 'lucide-react';

function formatNumber(value, fallback = '—') {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return fallback;
  return new Intl.NumberFormat().format(Math.round(Number(value)));
}

function formatSleep(minutes) {
  const total = Math.round(Number(minutes || 0));
  if (!total) return '—';
  const hours = Math.floor(total / 60);
  const mins = total % 60;
  return mins ? `${hours}h ${mins}m` : `${hours}h`;
}

function formatSyncedAt(value) {
  if (!value) return 'Not synced yet';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Synced';
  return `Synced ${date.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}`;
}

function HealthMetric({ icon: Icon, label, value, detail, tone = 'text-frost2' }) {
  return (
    <div className="rounded-3xl border border-line bg-ink/45 p-3 sm:p-4">
      <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-nord4/70">
        <Icon className={`h-4 w-4 ${tone}`} />
        {label}
      </div>
      <p className="mt-2 text-2xl font-semibold text-nord6">{value}</p>
      {detail ? <p className="mt-1 text-xs text-nord4/65">{detail}</p> : null}
    </div>
  );
}

export function HealthSummaryCard({ health, weekly = [] }) {
  const daily = health?.daily;
  const workouts = health?.workouts || [];
  const weeklySteps = weekly.reduce((total, item) => total + Number(item.steps || 0), 0);
  const weeklyActiveCalories = weekly.reduce((total, item) => total + Number(item.active_calories || 0), 0);

  if (!daily) {
    return (
      <div>
        <div className="mb-4 flex items-center gap-2">
          <Watch className="h-5 w-5 text-frost2" />
          <h2 className="text-xl font-semibold">Watch activity</h2>
        </div>
        <div className="rounded-3xl border border-dashed border-line bg-ink/40 p-4 text-sm text-nord4/75">
          No watch data synced for this date yet. Once your iPhone Shortcut posts Apple Health data, your Xiaomi Band activity will show here.
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-2">
          <Watch className="h-5 w-5 text-frost2" />
          <h2 className="text-xl font-semibold">Watch activity</h2>
        </div>
        <span className="w-fit rounded-full border border-line bg-panel-3 px-3 py-1 text-xs text-nord4/75">
          {formatSyncedAt(daily.synced_at)}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <HealthMetric icon={Footprints} label="Steps" value={formatNumber(daily.steps)} detail={`${formatNumber(weeklySteps)} this week`} />
        <HealthMetric icon={Flame} label="Active burn" value={`${formatNumber(daily.active_calories)} kcal`} detail={`${formatNumber(weeklyActiveCalories)} kcal this week`} tone="text-amber" />
        <HealthMetric icon={BedDouble} label="Sleep" value={formatSleep(daily.sleep_minutes)} detail="From Apple Health" tone="text-frost3" />
        <HealthMetric icon={HeartPulse} label="Heart" value={daily.avg_heart_rate ? `${Math.round(daily.avg_heart_rate)} bpm` : '—'} detail={daily.resting_heart_rate ? `Resting ${Math.round(daily.resting_heart_rate)} bpm` : 'Average HR'} tone="text-rose" />
      </div>

      <div className="mt-3 rounded-3xl border border-line bg-ink/45 p-3 sm:p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-medium text-nord6">
            <Activity className="h-4 w-4 text-green" />
            Workouts
          </div>
          <span className="rounded-full bg-panel-3 px-3 py-1 text-xs text-nord4/75">
            {daily.workout_count || workouts.length || 0} session{(daily.workout_count || workouts.length || 0) === 1 ? '' : 's'} · {formatNumber(daily.workout_minutes || 0)} min
          </span>
        </div>
        {workouts.length ? (
          <div className="mt-3 space-y-2">
            {workouts.slice(0, 3).map((workout) => (
              <div key={workout.id || workout.external_id} className="flex items-center justify-between gap-3 rounded-2xl bg-panel-2 px-3 py-2 text-sm">
                <span className="min-w-0 truncate text-nord5">{workout.workout_type || 'Workout'}</span>
                <span className="shrink-0 text-nord4/70">{formatNumber(workout.duration_minutes || 0)} min · {formatNumber(workout.calories || 0)} kcal</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-nord4/65">No workout sessions synced for this date.</p>
        )}
      </div>
    </div>
  );
}
