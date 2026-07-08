import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import { validationResult, query } from 'express-validator';
import { addDays, formatISO, startOfWeek } from 'date-fns';
import { config } from './config.js';
import { createToken, loginLimiter, requireAuth, requireHealthSyncAuth, verifyPassword } from './auth.js';
import { lookupBarcode } from './openfoodfacts.js';
import {
  createOrUpdateFood,
  deleteEntry,
  getEntriesForDate,
  getFrequentFoods,
  getRecentHistory,
  getSettings,
  getWeeklySummary,
  getHealthMetricsForDate,
  getHealthWeeklySummary,
  listFoods,
  logEntry,
  updateSettings,
  upsertHealthMetrics,
  getFoodByBarcode
} from './repository.js';
import {
  barcodeValidation,
  dateQueryValidation,
  deleteEntryValidation,
  entryValidation,
  foodValidation,
  healthSyncValidation,
  loginValidation,
  settingsValidation
} from './validation.js';
import { todayIso } from './utils.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: config.corsOrigin, credentials: false }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('combined'));

function handleValidation(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return res.status(400).json({ errors: result.array() });
  }
  return next();
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.post('/api/auth/login', loginLimiter, loginValidation, handleValidation, async (req, res) => {
  if (config.authMode === 'proxy') {
    return res.status(400).json({ error: 'Proxy auth mode enabled; app login disabled.' });
  }

  const { username, password } = req.body;
  const isValid = await verifyPassword(username, password);
  if (!isValid) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  return res.json({ token: createToken() });
});

app.post('/api/health-sync', requireHealthSyncAuth, healthSyncValidation, handleValidation, (req, res) => {
  res.status(201).json(upsertHealthMetrics(req.body));
});

app.use('/api', requireAuth);

app.get('/api/settings', (_req, res) => {
  res.json(getSettings());
});

app.get('/api/health-metrics', dateQueryValidation, handleValidation, (req, res) => {
  const date = req.query.date || todayIso();
  res.json(getHealthMetricsForDate(date));
});

app.get('/api/health-metrics/weekly', [
  ...dateQueryValidation,
  query('start').optional().isISO8601({ strict: true })
], handleValidation, (req, res) => {
  const start = req.query.start || formatISO(startOfWeek(new Date(req.query.date || todayIso()), { weekStartsOn: 1 }), { representation: 'date' });
  const end = formatISO(addDays(new Date(start), 6), { representation: 'date' });
  res.json(getHealthWeeklySummary(start, end));
});

app.put('/api/settings', settingsValidation, handleValidation, (req, res) => {
  res.json(updateSettings(req.body));
});

app.get('/api/dashboard', dateQueryValidation, handleValidation, (req, res) => {
  const date = req.query.date || todayIso();
  const day = getEntriesForDate(date);
  const weekStart = startOfWeek(new Date(date), { weekStartsOn: 1 });
  const weekEnd = addDays(weekStart, 6);
  const weekStartIso = formatISO(weekStart, { representation: 'date' });
  const weekEndIso = formatISO(weekEnd, { representation: 'date' });
  const weekly = getWeeklySummary(weekStartIso, weekEndIso);

  res.json({
    date,
    settings: getSettings(),
    day,
    weekly,
    health: getHealthMetricsForDate(date),
    healthWeekly: getHealthWeeklySummary(weekStartIso, weekEndIso),
    frequentFoods: getFrequentFoods(),
    history: getRecentHistory()
  });
});

app.get('/api/foods', (req, res) => {
  res.json(listFoods(String(req.query.search || '')));
});

app.post('/api/foods', foodValidation, handleValidation, (req, res) => {
  res.status(201).json(createOrUpdateFood(req.body));
});

app.get('/api/barcode/:barcode', barcodeValidation, handleValidation, async (req, res) => {
  try {
    const barcode = req.params.barcode;
    const localFood = getFoodByBarcode(barcode);
    if (localFood) {
      return res.json({ source: 'local', food: localFood });
    }

    const remoteFood = await lookupBarcode(barcode);
    if (!remoteFood) {
      return res.status(404).json({ error: 'Product not found. Please add it manually.', barcode });
    }

    const normalized = {
      ...remoteFood,
      calories: Number(remoteFood.calories || 0),
      protein: Number(remoteFood.protein || 0),
      carbs: Number(remoteFood.carbs || 0),
      fat: Number(remoteFood.fat || 0),
      source: remoteFood.source || 'openfoodfacts'
    };

    const saved = createOrUpdateFood(normalized);
    return res.json({ source: 'openfoodfacts', food: saved });
  } catch (error) {
    console.error('Barcode lookup failed:', error);
    return res.status(502).json({ error: 'Barcode lookup failed. Please try again or add the food manually.' });
  }
});

app.post('/api/entries', entryValidation, handleValidation, (req, res) => {
  res.status(201).json(logEntry(req.body));
});

app.delete('/api/entries/:id', deleteEntryValidation, handleValidation, (req, res) => {
  deleteEntry(Number(req.params.id));
  res.status(204).send();
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(config.port, () => {
  console.log(`Calorie Tracker API listening on port ${config.port}`);
});
