import { Trash2 } from 'lucide-react';

function totalsFor(entries) {
  return entries.reduce((acc, entry) => ({
    calories: acc.calories + Number(entry.calories || 0),
    protein: acc.protein + Number(entry.protein || 0),
    carbs: acc.carbs + Number(entry.carbs || 0),
    fat: acc.fat + Number(entry.fat || 0)
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
}

export function MealSection({ title, entries, onDelete }) {
  const totals = totalsFor(entries);

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-nord6">{title}</h3>
          <p className="text-sm text-nord4/65">{entries.length} items</p>
        </div>
        {entries.length ? (
          <div className="rounded-full bg-panel-3 px-3 py-1 text-xs text-nord5">
            {Math.round(totals.calories)} kcal · P {Math.round(totals.protein)}g · C {Math.round(totals.carbs)}g · F {Math.round(totals.fat)}g
          </div>
        ) : null}
      </div>
      {entries.length === 0 ? (
        <div className="rounded-3xl border border-line bg-ink/40 p-4 text-sm text-nord4/65">Nothing logged yet.</div>
      ) : (
        entries.map((entry) => (
          <div key={entry.id} className="flex items-start justify-between gap-3 rounded-3xl border border-line bg-ink/50 p-3 sm:gap-4 sm:p-4">
            <div className="min-w-0">
              <p className="font-medium text-nord6">{entry.food_name || entry.custom_name}</p>
              <p className="mt-1 text-sm text-nord4/65">
                {entry.serving_amount && Number(entry.serving_amount) !== 1 ? `${entry.serving_amount} servings · ` : ''}
                {Math.round(entry.calories)} kcal · P {Math.round(entry.protein)}g · C {Math.round(entry.carbs)}g · F {Math.round(entry.fat)}g
              </p>
              {entry.serving_size ? <p className="mt-1 text-xs text-nord4/50">Base serving: {entry.serving_size}</p> : null}
              {entry.notes ? <p className="mt-2 text-xs text-nord4/50">{entry.notes}</p> : null}
            </div>
            <button type="button" onClick={() => onDelete(entry.id)} className="shrink-0 rounded-2xl border border-line p-2.5 text-nord4/65 hover:text-rose" aria-label={`Delete ${entry.food_name || entry.custom_name}`}>
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))
      )}
    </div>
  );
}
