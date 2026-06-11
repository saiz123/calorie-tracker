import { Activity, AlertTriangle, CheckCircle2, Target } from 'lucide-react';

function macroState(value, goal, mode = 'under') {
  const remaining = Math.round((goal || 0) - (value || 0));
  const percent = goal ? Math.round(((value || 0) / goal) * 100) : 0;

  if (!goal) {
    return { remaining, percent, tone: 'text-nord4', label: 'No goal set' };
  }

  if (mode === 'protein') {
    if (percent >= 100) return { remaining, percent, tone: 'text-green', label: 'Protein target hit' };
    if (percent >= 75) return { remaining, percent, tone: 'text-frost2', label: `${remaining}g protein left` };
    return { remaining, percent, tone: 'text-amber', label: `${remaining}g protein left` };
  }

  if (remaining < 0) return { remaining, percent, tone: 'text-rose', label: `${Math.abs(remaining)} kcal over` };
  if (remaining <= 250) return { remaining, percent, tone: 'text-amber', label: `${remaining} kcal buffer` };
  return { remaining, percent, tone: 'text-green', label: `${remaining} kcal left` };
}

function StatPill({ label, value, tone }) {
  return (
    <div className="rounded-2xl border border-line bg-ink/45 px-4 py-3">
      <p className="text-xs uppercase tracking-[0.18em] text-nord4/60">{label}</p>
      <p className={`mt-1 text-lg font-semibold ${tone}`}>{value}</p>
    </div>
  );
}

export function DailyCoachCard({ totals, settings, mealCount }) {
  const calories = macroState(totals.calories, settings.calorie_goal);
  const protein = macroState(totals.protein, settings.protein_goal, 'protein');
  const overCalories = calories.remaining < 0;
  const lowProtein = settings.protein_goal && protein.percent < 70;

  const nextAction = overCalories
    ? 'Keep the rest of today lean: prioritize water, vegetables, and protein-only snacks.'
    : lowProtein
      ? 'Protein is behind. Add chicken, eggs, Greek yogurt/curd, paneer/tofu, dal, or one whey scoop.'
      : calories.remaining > 700
        ? 'You still have room. Plan a real meal instead of random snacks so macros stay balanced.'
        : 'Good pace. Keep portions measured for the next meal and protect your calorie buffer.';

  return (
    <div className="rounded-4xl border border-line bg-panel p-4 shadow-panel">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-frost2" />
            <h2 className="text-xl font-semibold text-nord6">Today’s target coach</h2>
          </div>
          <p className="mt-2 text-sm text-nord4/70">Quick read on what to eat next without breaking the 2200 kcal / high-protein plan.</p>
        </div>
        {overCalories ? <AlertTriangle className="h-5 w-5 text-rose" /> : <CheckCircle2 className="h-5 w-5 text-green" />}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <StatPill label="Calories" value={calories.label} tone={calories.tone} />
        <StatPill label="Protein" value={protein.label} tone={protein.tone} />
        <StatPill label="Logged" value={`${mealCount} items`} tone="text-frost2" />
      </div>

      <div className="mt-4 flex gap-3 rounded-3xl border border-line bg-ink/45 p-4">
        <Activity className="mt-0.5 h-4 w-4 shrink-0 text-frost2" />
        <p className="text-sm leading-6 text-nord5">{nextAction}</p>
      </div>
    </div>
  );
}
