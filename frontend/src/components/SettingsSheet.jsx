import { useState } from 'react';

export function SettingsSheet({ settings, onSave }) {
  const [form, setForm] = useState(settings);

  if (!settings) return null;

  async function submit(event) {
    event.preventDefault();
    await onSave({
      ...form,
      calorie_goal: Number(form.calorie_goal),
      protein_goal: Number(form.protein_goal),
      carbs_goal: Number(form.carbs_goal),
      fat_goal: Number(form.fat_goal),
      target_weight: form.target_weight ? Number(form.target_weight) : null
    });
  }

  return (
    <form className="grid gap-2 sm:gap-3 md:grid-cols-2" onSubmit={submit}>
      <input className="rounded-2xl border border-line bg-ink/70 px-4 py-3 text-base text-nord6" inputMode="numeric" value={form.calorie_goal} onChange={(e) => setForm((prev) => ({ ...prev, calorie_goal: e.target.value }))} placeholder="Calorie goal" />
      <input className="rounded-2xl border border-line bg-ink/70 px-4 py-3 text-base text-nord6" inputMode="numeric" value={form.protein_goal} onChange={(e) => setForm((prev) => ({ ...prev, protein_goal: e.target.value }))} placeholder="Protein goal" />
      <input className="rounded-2xl border border-line bg-ink/70 px-4 py-3 text-base text-nord6" inputMode="numeric" value={form.carbs_goal} onChange={(e) => setForm((prev) => ({ ...prev, carbs_goal: e.target.value }))} placeholder="Carbs goal" />
      <input className="rounded-2xl border border-line bg-ink/70 px-4 py-3 text-base text-nord6" inputMode="numeric" value={form.fat_goal} onChange={(e) => setForm((prev) => ({ ...prev, fat_goal: e.target.value }))} placeholder="Fat goal" />
      <select className="rounded-2xl border border-line bg-ink/70 px-4 py-3 text-base text-nord6" value={form.weight_goal} onChange={(e) => setForm((prev) => ({ ...prev, weight_goal: e.target.value }))}>
        <option value="lose">Lose</option>
        <option value="maintain">Maintain</option>
        <option value="gain">Gain</option>
      </select>
      <input className="rounded-2xl border border-line bg-ink/70 px-4 py-3 text-base text-nord6" inputMode="decimal" value={form.target_weight || ''} onChange={(e) => setForm((prev) => ({ ...prev, target_weight: e.target.value }))} placeholder="Target weight (optional)" />
      <button className="rounded-2xl bg-panel-3 px-4 py-3.5 font-semibold text-nord6 md:col-span-2">Save settings</button>
    </form>
  );
}
