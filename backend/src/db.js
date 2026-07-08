import Database from 'better-sqlite3';
import { config } from './config.js';

const db = new Database(config.dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    calorie_goal INTEGER NOT NULL DEFAULT 2200,
    protein_goal INTEGER NOT NULL DEFAULT 180,
    carbs_goal INTEGER NOT NULL DEFAULT 220,
    fat_goal INTEGER NOT NULL DEFAULT 70,
    weight_goal TEXT NOT NULL DEFAULT 'maintain',
    target_weight REAL,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS foods (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    brand TEXT,
    barcode TEXT UNIQUE,
    serving_size TEXT,
    calories REAL NOT NULL,
    protein REAL NOT NULL,
    carbs REAL NOT NULL,
    fat REAL NOT NULL,
    source TEXT NOT NULL DEFAULT 'manual',
    last_used_at TEXT,
    usage_count INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS food_cache (
    barcode TEXT PRIMARY KEY,
    payload TEXT NOT NULL,
    fetched_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS daily_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    entry_date TEXT NOT NULL,
    meal_type TEXT NOT NULL CHECK (meal_type IN ('breakfast', 'lunch', 'dinner', 'snacks')),
    food_id INTEGER,
    custom_name TEXT,
    serving_amount REAL NOT NULL DEFAULT 1,
    calories REAL NOT NULL,
    protein REAL NOT NULL,
    carbs REAL NOT NULL,
    fat REAL NOT NULL,
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (food_id) REFERENCES foods(id) ON DELETE SET NULL
  );

  CREATE INDEX IF NOT EXISTS idx_daily_entries_date ON daily_entries(entry_date);
  CREATE INDEX IF NOT EXISTS idx_daily_entries_meal ON daily_entries(meal_type);
  CREATE INDEX IF NOT EXISTS idx_foods_name ON foods(name);

  CREATE TABLE IF NOT EXISTS health_daily_metrics (
    metric_date TEXT PRIMARY KEY,
    steps INTEGER NOT NULL DEFAULT 0,
    active_calories REAL NOT NULL DEFAULT 0,
    total_calories REAL,
    sleep_minutes INTEGER NOT NULL DEFAULT 0,
    avg_heart_rate REAL,
    resting_heart_rate REAL,
    workout_minutes INTEGER NOT NULL DEFAULT 0,
    workout_count INTEGER NOT NULL DEFAULT 0,
    source TEXT NOT NULL DEFAULT 'apple_health_shortcut',
    synced_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS health_workouts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    external_id TEXT UNIQUE,
    workout_date TEXT NOT NULL,
    started_at TEXT,
    ended_at TEXT,
    workout_type TEXT,
    calories REAL,
    distance_meters REAL,
    duration_minutes REAL,
    source TEXT NOT NULL DEFAULT 'apple_health_shortcut',
    synced_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE INDEX IF NOT EXISTS idx_health_workouts_date ON health_workouts(workout_date);
`);

db.prepare(`
  INSERT INTO settings (id)
  SELECT 1
  WHERE NOT EXISTS (SELECT 1 FROM settings WHERE id = 1)
`).run();

export default db;
