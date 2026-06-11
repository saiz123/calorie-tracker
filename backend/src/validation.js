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
