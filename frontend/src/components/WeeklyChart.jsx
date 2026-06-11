import { addDays, format, parseISO, startOfWeek } from 'date-fns';
import { ResponsiveContainer, AreaChart, Area, CartesianGrid, ReferenceLine, Tooltip, XAxis, YAxis } from 'recharts';

function buildWeek(data, selectedDate) {
  const sourceDate = selectedDate ? parseISO(selectedDate) : (data[0]?.entry_date ? parseISO(data[0].entry_date) : new Date());
  const monday = startOfWeek(sourceDate, { weekStartsOn: 1 });
  const byDate = new Map(data.map((item) => [item.entry_date, item]));

  return Array.from({ length: 7 }, (_, index) => {
    const entryDate = format(addDays(monday, index), 'yyyy-MM-dd');
    const existing = byDate.get(entryDate) || {};
    return {
      entry_date: entryDate,
      day: format(parseISO(entryDate), 'EEE'),
      calories: Number(existing.calories || 0),
      protein: Number(existing.protein || 0),
      carbs: Number(existing.carbs || 0),
      fat: Number(existing.fat || 0)
    };
  });
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;

  return (
    <div className="rounded-2xl border border-line bg-ink px-4 py-3 text-sm text-nord5 shadow-panel">
      <p className="font-semibold text-nord6">{label} · {row.entry_date}</p>
      <p className="mt-1 text-frost2">{Math.round(row.calories)} kcal</p>
      <p className="text-nord4/70">P {Math.round(row.protein)}g · C {Math.round(row.carbs)}g · F {Math.round(row.fat)}g</p>
    </div>
  );
}

export function WeeklyChart({ data, calorieGoal, selectedDate }) {
  const week = buildWeek(data || [], selectedDate);

  return (
    <div className="h-56 w-full sm:h-72">
      <ResponsiveContainer>
        <AreaChart data={week} margin={{ top: 10, right: 6, bottom: 0, left: -26 }}>
          <defs>
            <linearGradient id="calories" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#88c0d0" stopOpacity={0.82} />
              <stop offset="100%" stopColor="#88c0d0" stopOpacity={0.06} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(216,222,233,0.12)" />
          <XAxis dataKey="day" stroke="#d8dee9" tickLine={false} axisLine={false} />
          <YAxis stroke="#d8dee9" tickLine={false} axisLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine y={calorieGoal} stroke="#ebcb8b" strokeDasharray="5 5" label={{ value: 'goal', fill: '#ebcb8b', fontSize: 12 }} />
          <Area type="monotone" dataKey="calories" stroke="#88c0d0" fill="url(#calories)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
