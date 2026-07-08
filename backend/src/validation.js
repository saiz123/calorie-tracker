import { body, param, query } from 'express-validator';

export const loginValidation = [
  body('username').isString().trim().isLength({ min: 1, max: 64 }),
  body('password').isString().isLength({ min: 8, max: 256 })
];

export const settingsValidation = [
  body('calorie_goal').isInt({ min: 1000, max: 10000 }),
  body('protein_goal').isInt({ min: 0, max: 1000 }),
  body('carbs_goal').isInt({ min: 0, max: 1000 }),
  body('fat_goal').isInt({ min: 0, max: 500 }),
  body('weight_goal').isIn(['lose', 'maintain', 'gain']),
  body('target_weight').optional({ nullable: true }).isFloat({ min: 0, max: 1000 })
];

export const foodValidation = [
  body('name').isString().trim().isLength({ min: 1, max: 120 }),
  body('brand').optional({ nullable: true }).isString().trim().isLength({ max: 120 }),
  body('barcode').optional({ nullable: true }).isString().trim().isLength({ min: 4, max: 64 }),
  body('serving_size').optional({ nullable: true }).isString().trim().isLength({ max: 60 }),
  body('calories').isFloat({ min: 0, max: 5000 }),
  body('protein').isFloat({ min: 0, max: 1000 }),
  body('carbs').isFloat({ min: 0, max: 1000 }),
  body('fat').isFloat({ min: 0, max: 1000 }),
  body('source').optional().isIn(['manual', 'openfoodfacts'])
];

export const entryValidation = [
  body('entry_date').isISO8601({ strict: true }),
  body('meal_type').isIn(['breakfast', 'lunch', 'dinner', 'snacks']),
  body('food_id').optional({ nullable: true }).isInt({ min: 1 }),
  body('custom_name').optional({ nullable: true }).isString().trim().isLength({ max: 120 }),
  body('serving_amount').isFloat({ min: 0.1, max: 100 }),
  body('calories').isFloat({ min: 0, max: 5000 }),
  body('protein').isFloat({ min: 0, max: 1000 }),
  body('carbs').isFloat({ min: 0, max: 1000 }),
  body('fat').isFloat({ min: 0, max: 1000 }),
  body('notes').optional({ nullable: true }).isString().trim().isLength({ max: 240 })
];

export const barcodeValidation = [
  param('barcode').isString().trim().isLength({ min: 4, max: 64 })
];

export const dateQueryValidation = [
  query('date').optional().isISO8601({ strict: true })
];

export const deleteEntryValidation = [
  param('id').isInt({ min: 1 })
];

export const healthSyncValidation = [
  body('metric_date').isISO8601({ strict: true }),
  body('steps').optional({ nullable: true }).isInt({ min: 0, max: 200000 }),
  body('active_calories').optional({ nullable: true }).isFloat({ min: 0, max: 20000 }),
  body('total_calories').optional({ nullable: true }).isFloat({ min: 0, max: 30000 }),
  body('sleep_minutes').optional({ nullable: true }).isInt({ min: 0, max: 1440 }),
  body('avg_heart_rate').optional({ nullable: true }).isFloat({ min: 20, max: 250 }),
  body('resting_heart_rate').optional({ nullable: true }).isFloat({ min: 20, max: 250 }),
  body('workout_minutes').optional({ nullable: true }).isInt({ min: 0, max: 1440 }),
  body('workout_count').optional({ nullable: true }).isInt({ min: 0, max: 100 }),
  body('source').optional({ nullable: true }).isString().trim().isLength({ min: 1, max: 80 }),
  body('workouts').optional({ nullable: true }).isArray({ max: 50 }),
  body('workouts.*.external_id').optional({ nullable: true }).isString().trim().isLength({ max: 160 }),
  body('workouts.*.workout_date').optional({ nullable: true }).isISO8601({ strict: true }),
  body('workouts.*.started_at').optional({ nullable: true }).isISO8601(),
  body('workouts.*.ended_at').optional({ nullable: true }).isISO8601(),
  body('workouts.*.workout_type').optional({ nullable: true }).isString().trim().isLength({ max: 80 }),
  body('workouts.*.type').optional({ nullable: true }).isString().trim().isLength({ max: 80 }),
  body('workouts.*.calories').optional({ nullable: true }).isFloat({ min: 0, max: 20000 }),
  body('workouts.*.distance_meters').optional({ nullable: true }).isFloat({ min: 0, max: 1000000 }),
  body('workouts.*.duration_minutes').optional({ nullable: true }).isFloat({ min: 0, max: 1440 }),
  body('workouts.*.source').optional({ nullable: true }).isString().trim().isLength({ max: 80 })
];
