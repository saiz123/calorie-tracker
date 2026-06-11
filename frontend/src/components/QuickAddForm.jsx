import { useMemo, useState } from 'react';
import { Plus, Search, Utensils } from 'lucide-react';

const mealOptions = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snacks', label: 'Snacks' }
];

function defaultMealType() {
  const hour = new Date().getHours();
  if (hour < 11) return 'breakfast';
  if (hour < 16) return 'lunch';
  if (hour < 21) return 'dinner';
  return 'snacks';
}

function toNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function scaleMacro(value, amount) {
  return Math.round(toNumber(value) * amount * 10) / 10;
}

function macroLine(food, servingAmount = 1) {
  if (!food) return '';
  const calories = scaleMacro(food.calories, servingAmount);
  const protein = scaleMacro(food.protein, servingAmount);
  const carbs = scaleMacro(food.carbs, servingAmount);
  const fat = scaleMacro(food.fat, servingAmount);
  return `${Math.round(calories)} kcal · P ${Math.round(protein)}g · C ${Math.round(carbs)}g · F ${Math.round(fat)}g`;
}

export function QuickAddForm({ foods, frequentFoods = [], onCreateFood, onLogEntry, selectedDate }) {
  const [search, setSearch] = useState('');
  const [mealType, setMealType] = useState(defaultMealType());
  const [selectedFoodId, setSelectedFoodId] = useState('');
  const [servingAmount, setServingAmount] = useState('1');
  const [manual, setManual] = useState({ name: '', serving_size: '1 serving', calories: '', protein: '', carbs: '', fat: '' });
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const filteredFoods = useMemo(() => {
    const value = search.toLowerCase().trim();
    return foods
      .filter((food) => !value || [food.name, food.brand].filter(Boolean).some((field) => field.toLowerCase().includes(value)))
      .slice(0, 50);
  }, [foods, search]);

  const selectedFood = useMemo(
    () => foods.find((food) => String(food.id) === selectedFoodId),
    [foods, selectedFoodId]
  );

  const amount = Math.max(0.1, toNumber(servingAmount) || 1);
  const canSubmit = selectedFood ? true : manual.name.trim() && manual.calories !== '';

  function chooseFood(food) {
    setSelectedFoodId(String(food.id));
    setSearch(food.name);
    setServingAmount('1');
  }

  async function submitFood(event) {
    event.preventDefault();
    if (!canSubmit || submitting) return;

    setSubmitting(true);
    try {
      if (selectedFood) {
        await onLogEntry({
          entry_date: selectedDate,
          meal_type: mealType,
          food_id: selectedFood.id,
          custom_name: null,
          serving_amount: amount,
          calories: scaleMacro(selectedFood.calories, amount),
          protein: scaleMacro(selectedFood.protein, amount),
          carbs: scaleMacro(selectedFood.carbs, amount),
          fat: scaleMacro(selectedFood.fat, amount),
          notes
        });
      } else {
        const newFood = await onCreateFood({
          name: manual.name.trim(),
          brand: '',
          barcode: null,
          serving_size: manual.serving_size.trim() || '1 serving',
          calories: toNumber(manual.calories),
          protein: toNumber(manual.protein),
          carbs: toNumber(manual.carbs),
          fat: toNumber(manual.fat),
          source: 'manual'
        });

        await onLogEntry({
          entry_date: selectedDate,
          meal_type: mealType,
          food_id: newFood.id,
          custom_name: null,
          serving_amount: amount,
          calories: scaleMacro(newFood.calories, amount),
          protein: scaleMacro(newFood.protein, amount),
          carbs: scaleMacro(newFood.carbs, amount),
          fat: scaleMacro(newFood.fat, amount),
          notes
        });
      }

      setSelectedFoodId('');
      setSearch('');
      setServingAmount('1');
      setManual({ name: '', serving_size: '1 serving', calories: '', protein: '', carbs: '', fat: '' });
      setNotes('');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={submitFood}>
      {frequentFoods.length ? (
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-nord4/70">
            <Utensils className="h-4 w-4" />
            Fast picks
          </div>
          <div className="flex snap-x gap-2 overflow-x-auto pb-2 [-webkit-overflow-scrolling:touch]">
            {frequentFoods.slice(0, 8).map((food) => (
              <button
                key={food.id}
                type="button"
                onClick={() => chooseFood(food)}
                className="max-w-[72vw] shrink-0 snap-start truncate rounded-full border border-line bg-panel-2 px-3 py-2 text-sm text-nord5 transition hover:border-frost2 hover:text-nord6"
              >
                {food.name}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="flex items-center gap-2 rounded-3xl border border-line bg-ink/60 px-4 py-3">
        <Search className="h-4 w-4 text-nord4/65" />
        <input className="w-full bg-transparent text-base text-nord6 outline-none placeholder:text-nord4/50" placeholder="Search foods or choose manual entry" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="grid grid-cols-4 gap-2 overflow-x-auto pb-1 max-[430px]:flex max-[430px]:snap-x max-[430px]:[-webkit-overflow-scrolling:touch]">
        {mealOptions.map((meal) => (
          <button
            key={meal.value}
            type="button"
            onClick={() => setMealType(meal.value)}
            className={`min-w-[6.5rem] snap-start rounded-2xl px-3 py-3 text-sm font-medium transition ${mealType === meal.value ? 'bg-frost2 text-nord0' : 'bg-panel-2 text-nord4 hover:text-nord6'}`}
          >
            {meal.label}
          </button>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-[1fr_9rem]">
        <select className="w-full min-w-0 rounded-2xl border border-line bg-ink/70 px-4 py-3 text-base text-nord6" value={selectedFoodId} onChange={(e) => setSelectedFoodId(e.target.value)}>
          <option value="">Manual entry</option>
          {filteredFoods.map((food) => (
            <option key={food.id} value={food.id}>{food.name}{food.brand ? ` - ${food.brand}` : ''}</option>
          ))}
        </select>
        <input
          className="rounded-2xl border border-line bg-ink/70 px-4 py-3 text-base text-nord6 placeholder:text-nord4/50"
          inputMode="decimal"
          min="0.1"
          step="0.1"
          type="number"
          value={servingAmount}
          onChange={(e) => setServingAmount(e.target.value)}
          aria-label="Serving amount"
          placeholder="Servings"
        />
      </div>

      {selectedFood ? (
        <div className="rounded-3xl border border-frost2/30 bg-frost2/10 p-4 text-sm text-nord5">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-medium text-nord6">{amount} × {selectedFood.serving_size || 'serving'} of {selectedFood.name}</p>
            <p className="text-frost2">{macroLine(selectedFood, amount)}</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          <input className="col-span-2 rounded-2xl border border-line bg-ink/70 px-4 py-3 text-base text-nord6 placeholder:text-nord4/50" placeholder="Food name" value={manual.name} onChange={(e) => setManual((prev) => ({ ...prev, name: e.target.value }))} required />
          <input className="col-span-2 rounded-2xl border border-line bg-ink/70 px-4 py-3 text-base text-nord6 placeholder:text-nord4/50" placeholder="Serving size, e.g. 1 roti, 1 cup cooked rice" value={manual.serving_size} onChange={(e) => setManual((prev) => ({ ...prev, serving_size: e.target.value }))} />
          <input className="rounded-2xl border border-line bg-ink/70 px-3 py-3 text-base text-nord6 placeholder:text-nord4/50 sm:px-4" inputMode="decimal" type="number" min="0" step="0.1" placeholder="Calories" value={manual.calories} onChange={(e) => setManual((prev) => ({ ...prev, calories: e.target.value }))} required />
          <input className="rounded-2xl border border-line bg-ink/70 px-3 py-3 text-base text-nord6 placeholder:text-nord4/50 sm:px-4" inputMode="decimal" type="number" min="0" step="0.1" placeholder="Protein" value={manual.protein} onChange={(e) => setManual((prev) => ({ ...prev, protein: e.target.value }))} />
          <input className="rounded-2xl border border-line bg-ink/70 px-3 py-3 text-base text-nord6 placeholder:text-nord4/50 sm:px-4" inputMode="decimal" type="number" min="0" step="0.1" placeholder="Carbs" value={manual.carbs} onChange={(e) => setManual((prev) => ({ ...prev, carbs: e.target.value }))} />
          <input className="rounded-2xl border border-line bg-ink/70 px-3 py-3 text-base text-nord6 placeholder:text-nord4/50 sm:px-4" inputMode="decimal" type="number" min="0" step="0.1" placeholder="Fat" value={manual.fat} onChange={(e) => setManual((prev) => ({ ...prev, fat: e.target.value }))} />
        </div>
      )}

      <textarea className="min-h-20 w-full rounded-2xl border border-line bg-ink/70 px-4 py-3 text-base text-nord6 placeholder:text-nord4/50" placeholder="Optional notes: recipe, portion detail, hunger, workout timing" value={notes} onChange={(e) => setNotes(e.target.value)} />

      <button disabled={!canSubmit || submitting} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-green px-4 py-3.5 font-semibold text-nord0 transition hover:bg-green/85 disabled:cursor-not-allowed disabled:opacity-50">
        <Plus className="h-4 w-4" />
        {submitting ? 'Logging...' : 'Log meal'}
      </button>
    </form>
  );
}
