import db from './db.js';
import { mapFood, sumMacros } from './utils.js';

export function getSettings() {
  return db.prepare('SELECT * FROM settings WHERE id = 1').get();
}

export function updateSettings(input) {
  db.prepare(`
    UPDATE settings
    SET calorie_goal = @calorie_goal,
        protein_goal = @protein_goal,
        carbs_goal = @carbs_goal,
        fat_goal = @fat_goal,
        weight_goal = @weight_goal,
        target_weight = @target_weight,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = 1
  `).run(input);
  return getSettings();
}

export function listFoods(search = '') {
  const query = `%${search.toLowerCase()}%`;
  const rows = db.prepare(`
    SELECT * FROM foods
    WHERE lower(name) LIKE ? OR lower(COALESCE(brand, '')) LIKE ?
    ORDER BY usage_count DESC, updated_at DESC
    LIMIT 50
  `).all(query, query);
  return rows.map(mapFood);
}

export function getFoodByBarcode(barcode) {
  return mapFood(db.prepare('SELECT * FROM foods WHERE barcode = ?').get(barcode));
}

export function createOrUpdateFood(food) {
  const existing = food.barcode ? db.prepare('SELECT id FROM foods WHERE barcode = ?').get(food.barcode) : null;
  if (existing) {
    db.prepare(`
      UPDATE foods
      SET name = @name,
          brand = @brand,
          serving_size = @serving_size,
          calories = @calories,
          protein = @protein,
          carbs = @carbs,
          fat = @fat,
          source = @source,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = @id
    `).run({ ...food, id: existing.id });
    return mapFood(db.prepare('SELECT * FROM foods WHERE id = ?').get(existing.id));
  }

  const result = db.prepare(`
    INSERT INTO foods (name, brand, barcode, serving_size, calories, protein, carbs, fat, source)
    VALUES (@name, @brand, @barcode, @serving_size, @calories, @protein, @carbs, @fat, @source)
  `).run(food);
  return mapFood(db.prepare('SELECT * FROM foods WHERE id = ?').get(result.lastInsertRowid));
}

export function logEntry(entry) {
  const result = db.prepare(`
    INSERT INTO daily_entries (entry_date, meal_type, food_id, custom_name, serving_amount, calories, protein, carbs, fat, notes)
    VALUES (@entry_date, @meal_type, @food_id, @custom_name, @serving_amount, @calories, @protein, @carbs, @fat, @notes)
  `).run(entry);

  if (entry.food_id) {
    db.prepare(`
      UPDATE foods
      SET usage_count = usage_count + 1,
          last_used_at = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(entry.food_id);
  }

  return db.prepare('SELECT * FROM daily_entries WHERE id = ?').get(result.lastInsertRowid);
}

export function deleteEntry(id) {
  db.prepare('DELETE FROM daily_entries WHERE id = ?').run(id);
}

export function getEntriesForDate(entryDate) {
  const rows = db.prepare(`
    SELECT e.*, f.name AS food_name, f.brand, f.serving_size
    FROM daily_entries e
    LEFT JOIN foods f ON f.id = e.food_id
    WHERE entry_date = ?
    ORDER BY created_at DESC
  `).all(entryDate);

  const grouped = {
    breakfast: [],
    lunch: [],
    dinner: [],
    snacks: []
  };

  for (const row of rows) {
    grouped[row.meal_type].push({
      ...row,
      calories: Number(row.calories),
      protein: Number(row.protein),
      carbs: Number(row.carbs),
      fat: Number(row.fat)
    });
  }

  return {
    grouped,
    totals: sumMacros(rows.map((row) => ({
      calories: Number(row.calories),
      protein: Number(row.protein),
      carbs: Number(row.carbs),
      fat: Number(row.fat)
    })))
  };
}

export function getWeeklySummary(startDate, endDate) {
  const rows = db.prepare(`
    SELECT entry_date,
           SUM(calories) AS calories,
           SUM(protein) AS protein,
           SUM(carbs) AS carbs,
           SUM(fat) AS fat
    FROM daily_entries
    WHERE entry_date BETWEEN ? AND ?
    GROUP BY entry_date
    ORDER BY entry_date ASC
  `).all(startDate, endDate);

  return rows.map((row) => ({
    entry_date: row.entry_date,
    calories: Number(row.calories || 0),
    protein: Number(row.protein || 0),
    carbs: Number(row.carbs || 0),
    fat: Number(row.fat || 0)
  }));
}

export function getFrequentFoods() {
  return db.prepare(`
    SELECT * FROM foods
    ORDER BY usage_count DESC, last_used_at DESC
    LIMIT 12
  `).all().map(mapFood);
}

export function getRecentHistory() {
  return db.prepare(`
    SELECT e.id, e.entry_date, e.meal_type, e.calories, e.protein, e.carbs, e.fat,
           COALESCE(f.name, e.custom_name) AS name,
           f.brand
    FROM daily_entries e
    LEFT JOIN foods f ON f.id = e.food_id
    ORDER BY e.created_at DESC
    LIMIT 20
  `).all().map((row) => ({
    ...row,
    calories: Number(row.calories),
    protein: Number(row.protein),
    carbs: Number(row.carbs),
    fat: Number(row.fat)
  }));
}
