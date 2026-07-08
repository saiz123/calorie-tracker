import { useEffect, useState } from 'react';
import { CalendarDays, Flame, History, Settings2 } from 'lucide-react';
import { api } from '../lib/api';
import { useDashboard } from '../hooks/useDashboard';
import { Card } from '../components/Card';
import { DailyCoachCard } from '../components/DailyCoachCard';
import { MetricRing } from '../components/MetricRing';
import { QuickAddForm } from '../components/QuickAddForm';
import { BarcodeScannerCard } from '../components/BarcodeScannerCard';
import { MealSection } from '../components/MealSection';
import { WeeklyChart } from '../components/WeeklyChart';
import { SettingsSheet } from '../components/SettingsSheet';
import { HealthSummaryCard } from '../components/HealthSummaryCard';

const mealTitle = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snacks: 'Snacks'
};

export function DashboardPage() {
  const { date, setDate, data, loading, error, refresh } = useDashboard();
  const [foods, setFoods] = useState([]);
  const [barcodeError, setBarcodeError] = useState('');
  const [barcodeSuccess, setBarcodeSuccess] = useState('');

  useEffect(() => {
    api.getFoods().then(setFoods).catch(() => {});
  }, []);

  async function createFood(payload) {
    const created = await api.createFood(payload);
    setFoods((prev) => [created, ...prev]);
    return created;
  }

  async function logEntry(payload) {
    await api.logEntry(payload);
    await refresh();
  }

  async function deleteEntry(id) {
    await api.deleteEntry(id);
    await refresh();
  }

  async function handleBarcodeLookup(barcode) {
    try {
      setBarcodeError('');
      setBarcodeSuccess('');
      const result = await api.lookupBarcode(barcode);
      const food = result?.food;

      if (!food || !food.id) {
        throw new Error('Barcode found, but food data was incomplete. Please add it manually.');
      }

      await logEntry({
        entry_date: date,
        meal_type: 'snacks',
        food_id: food.id,
        custom_name: null,
        serving_amount: 1,
        calories: Number(food.calories || 0),
        protein: Number(food.protein || 0),
        carbs: Number(food.carbs || 0),
        fat: Number(food.fat || 0),
        notes: `Scanned barcode ${barcode}`
      });

      setFoods((prev) => [food, ...prev.filter((item) => item.id !== food.id)]);
      setBarcodeSuccess(`Logged ${food.name || 'scanned food'} from barcode ${barcode}.`);
    } catch (err) {
      const message = err.message || 'Barcode lookup failed. You can still enter it manually.';
      if (/not found/i.test(message)) {
        setBarcodeError(`Product not found for barcode ${barcode}. Please add it manually.`);
      } else {
        setBarcodeError(message);
      }
    }
  }

  if (loading && !data) {
    return <div className="flex min-h-screen items-center justify-center bg-ink text-nord4">Loading your tracker...</div>;
  }

  if (error && !data) {
    return <div className="flex min-h-screen items-center justify-center bg-ink text-rose">{error}</div>;
  }

  const { settings, day, weekly, history } = data;

  return (
    <div className="min-h-screen bg-ink px-3 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] text-nord6 sm:px-4 sm:py-6">
      <div className="mx-auto max-w-6xl space-y-4 sm:space-y-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-frost2 sm:text-sm sm:tracking-[0.28em]">Private dashboard</p>
            <h1 className="mt-2 text-2xl font-semibold leading-tight sm:text-3xl">Daily calories & macros</h1>
          </div>
          <label className="flex w-full items-center gap-3 rounded-3xl border border-line bg-panel-2 px-4 py-3 md:w-auto">
            <CalendarDays className="h-4 w-4 text-nord4" />
            <span className="sr-only">Date</span>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="min-w-0 flex-1 bg-transparent text-base text-nord5 outline-none md:flex-none" />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <MetricRing label="Calories" value={day.totals.calories} goal={settings.calorie_goal} color="bg-frost4" unit="kcal" />
          <MetricRing label="Protein" value={day.totals.protein} goal={settings.protein_goal} color="bg-green" unit="g" />
          <MetricRing label="Carbs" value={day.totals.carbs} goal={settings.carbs_goal} color="bg-amber" unit="g" />
          <MetricRing label="Fat" value={day.totals.fat} goal={settings.fat_goal} color="bg-rose" unit="g" />
        </div>

        <DailyCoachCard
          totals={day.totals}
          settings={settings}
          mealCount={Object.values(day.grouped).reduce((total, entries) => total + entries.length, 0)}
        />

        <div className="grid min-w-0 gap-4 sm:gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <div className="min-w-0 space-y-4 sm:space-y-6">
            <Card>
              <div className="mb-3 flex items-center gap-2 sm:mb-4">
                <Flame className="h-5 w-5 text-frost2" />
                <h2 className="text-xl font-semibold">Quick log</h2>
              </div>
              <QuickAddForm foods={foods} frequentFoods={data.frequentFoods || []} onCreateFood={createFood} onLogEntry={logEntry} selectedDate={date} />
            </Card>

            <Card>
              <div className="mb-4 flex items-center gap-2">
                <History className="h-5 w-5 text-frost2" />
                <h2 className="text-xl font-semibold">Meals today</h2>
              </div>
              <div className="space-y-4 sm:space-y-5">
                {Object.entries(day.grouped).map(([meal, entries]) => (
                  <MealSection key={meal} title={mealTitle[meal]} entries={entries} onDelete={deleteEntry} />
                ))}
              </div>
            </Card>
          </div>

          <div className="min-w-0 space-y-4 sm:space-y-6">
            <Card>
              <HealthSummaryCard health={data.health} weekly={data.healthWeekly || []} />
            </Card>

            <Card>
              <h2 className="mb-3 text-xl font-semibold sm:mb-4">Barcode scanner</h2>
              <BarcodeScannerCard onLookup={handleBarcodeLookup} />
              {barcodeSuccess ? <p className="mt-3 text-sm text-green">{barcodeSuccess}</p> : null}
              {barcodeError ? <p className="mt-3 text-sm text-rose">{barcodeError}. You can still add it manually.</p> : null}
            </Card>

            <Card>
              <div className="mb-3 flex items-center gap-2 sm:mb-4">
                <Settings2 className="h-5 w-5 text-frost2" />
                <h2 className="text-xl font-semibold">Goals & settings</h2>
              </div>
              <SettingsSheet settings={settings} onSave={async (payload) => { await api.updateSettings(payload); await refresh(); }} />
            </Card>
          </div>
        </div>

        <div className="grid min-w-0 gap-4 sm:gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
          <Card>
            <h2 className="mb-4 text-xl font-semibold">Weekly trend</h2>
            <WeeklyChart data={weekly} calorieGoal={settings.calorie_goal} selectedDate={date} />
          </Card>

          <Card>
            <h2 className="mb-4 text-xl font-semibold">Recent history</h2>
            <div className="space-y-3">
              {history.length === 0 ? (
                <p className="text-sm text-nord4/65">Your recent food history will appear here.</p>
              ) : history.map((item) => (
                <div key={item.id} className="rounded-3xl border border-line bg-ink/50 p-3 sm:p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                    <div>
                      <p className="font-medium text-nord6">{item.name}</p>
                      <p className="mt-1 text-sm text-nord4/65">{item.entry_date} · {mealTitle[item.meal_type]}</p>
                    </div>
                    <span className="w-fit rounded-full bg-panel-3 px-3 py-1 text-sm text-nord5">{Math.round(item.calories)} kcal</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
