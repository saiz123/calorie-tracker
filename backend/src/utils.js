export function toNumber(value, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

export function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function sumMacros(rows) {
  return rows.reduce(
    (acc, row) => {
      acc.calories += row.calories;
      acc.protein += row.protein;
      acc.carbs += row.carbs;
      acc.fat += row.fat;
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
}

export function mapFood(row) {
  if (!row) return null;
  return {
    ...row,
    calories: Number(row.calories),
    protein: Number(row.protein),
    carbs: Number(row.carbs),
    fat: Number(row.fat),
    usage_count: Number(row.usage_count || 0)
  };
}
