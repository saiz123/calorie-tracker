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

function mapHealthDaily(row) {
  if (!row) return null;
  return {
    ...row,
    steps: Number(row.steps || 0),
    active_calories: Number(row.active_calories || 0),
    total_calories: row.total_calories === null || row.total_calories === undefined ? null : Number(row.total_calories),
    sleep_minutes: Number(row.sleep_minutes || 0),
    avg_heart_rate: row.avg_heart_rate === null || row.avg_heart_rate === undefined ? null : Number(row.avg_heart_rate),
    resting_heart_rate: row.resting_heart_rate === null || row.resting_heart_rate === undefined ? null : Number(row.resting_heart_rate),
    workout_minutes: Number(row.workout_minutes || 0),
    workout_count: Number(row.workout_count || 0)
  };
}

function mapWorkout(row) {
  if (!row) return null;
  return {
    ...row,
    calories: row.calories === null || row.calories === undefined ? null : Number(row.calories),
    distance_meters: row.distance_meters === null || row.distance_meters === undefined ? null : Number(row.distance_meters),
    duration_minutes: row.duration_minutes === null || row.duration_minutes === undefined ? null : Number(row.duration_minutes)
  };
}

export function getHealthMetricsForDate(metricDate) {
  const daily = mapHealthDaily(db.prepare('SELECT * FROM health_daily_metrics WHERE metric_date = ?').get(metricDate));
  const workouts = db.prepare(`
    SELECT * FROM health_workouts
    WHERE workout_date = ?
    ORDER BY COALESCE(started_at, created_at) DESC
  `).all(metricDate).map(mapWorkout);

  return { daily, workouts };
}

export function getHealthWeeklySummary(startDate, endDate) {
  const rows = db.prepare(`
    SELECT * FROM health_daily_metrics
    WHERE metric_date BETWEEN ? AND ?
    ORDER BY metric_date ASC
  `).all(startDate, endDate);

  return rows.map(mapHealthDaily);
}

export function upsertHealthMetrics(input) {
  const daily = {
    metric_date: input.metric_date,
    steps: Math.round(Number(input.steps || 0)),
    active_calories: Number(input.active_calories || 0),
    total_calories: input.total_calories === null || input.total_calories === undefined ? null : Number(input.total_calories),
    sleep_minutes: Math.round(Number(input.sleep_minutes || 0)),
    avg_heart_rate: input.avg_heart_rate === null || input.avg_heart_rate === undefined ? null : Number(input.avg_heart_rate),
    resting_heart_rate: input.resting_heart_rate === null || input.resting_heart_rate === undefined ? null : Number(input.resting_heart_rate),
    workout_minutes: Math.round(Number(input.workout_minutes || 0)),
    workout_count: Math.round(Number(input.workout_count || 0)),
    source: input.source || 'apple_health_shortcut'
  };

  const sync = db.transaction(() => {
    db.prepare(`
      INSERT INTO health_daily_metrics (
        metric_date, steps, active_calories, total_calories, sleep_minutes,
        avg_heart_rate, resting_heart_rate, workout_minutes, workout_count, source
      ) VALUES (
        @metric_date, @steps, @active_calories, @total_calories, @sleep_minutes,
        @avg_heart_rate, @resting_heart_rate, @workout_minutes, @workout_count, @source
      )
      ON CONFLICT(metric_date) DO UPDATE SET
        steps = excluded.steps,
        active_calories = excluded.active_calories,
        total_calories = excluded.total_calories,
        sleep_minutes = excluded.sleep_minutes,
        avg_heart_rate = excluded.avg_heart_rate,
        resting_heart_rate = excluded.resting_heart_rate,
        workout_minutes = excluded.workout_minutes,
        workout_count = excluded.workout_count,
        source = excluded.source,
        synced_at = CURRENT_TIMESTAMP,
        updated_at = CURRENT_TIMESTAMP
    `).run(daily);

    const workouts = Array.isArray(input.workouts) ? input.workouts : [];
    for (const [index, workout] of workouts.entries()) {
      const started = workout.started_at || null;
      const externalId = workout.external_id || `${daily.metric_date}-${started || 'workout'}-${index}`;
      db.prepare(`
        INSERT INTO health_workouts (
          external_id, workout_date, started_at, ended_at, workout_type,
          calories, distance_meters, duration_minutes, source
        ) VALUES (
          @external_id, @workout_date, @started_at, @ended_at, @workout_type,
          @calories, @distance_meters, @duration_minutes, @source
        )
        ON CONFLICT(external_id) DO UPDATE SET
          workout_date = excluded.workout_date,
          started_at = excluded.started_at,
          ended_at = excluded.ended_at,
          workout_type = excluded.workout_type,
          calories = excluded.calories,
          distance_meters = excluded.distance_meters,
          duration_minutes = excluded.duration_minutes,
          source = excluded.source,
          synced_at = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
      `).run({
        external_id: externalId,
        workout_date: workout.workout_date || daily.metric_date,
        started_at: started,
        ended_at: workout.ended_at || null,
        workout_type: workout.workout_type || workout.type || 'Workout',
        calories: workout.calories === null || workout.calories === undefined ? null : Number(workout.calories),
        distance_meters: workout.distance_meters === null || workout.distance_meters === undefined ? null : Number(workout.distance_meters),
        duration_minutes: workout.duration_minutes === null || workout.duration_minutes === undefined ? null : Number(workout.duration_minutes),
        source: workout.source || daily.source
      });
    }
  });

  sync();
  return getHealthMetricsForDate(daily.metric_date);
}
