import NodeCache from 'node-cache';
import { config } from './config.js';
import db from './db.js';

const memoryCache = new NodeCache({ stdTTL: 60 * 60 * 24 * 14 });

export async function lookupBarcode(barcode) {
  const cachedMemory = memoryCache.get(barcode);
  if (cachedMemory) {
    return cachedMemory;
  }

  const cachedDb = db.prepare('SELECT payload FROM food_cache WHERE barcode = ?').get(barcode);
  if (cachedDb) {
    const parsed = JSON.parse(cachedDb.payload);
    memoryCache.set(barcode, parsed);
    return parsed;
  }

  const response = await fetch(`${config.openFoodFactsBaseUrl}/product/${encodeURIComponent(barcode)}.json`);
  if (!response.ok) {
    throw new Error(`OpenFoodFacts lookup failed with ${response.status}`);
  }

  const data = await response.json();
  if (data.status !== 1 || !data.product) {
    return null;
  }

  const product = data.product;
  const nutriments = product.nutriments || {};
  const normalized = {
    barcode,
    name: product.product_name || product.generic_name || 'Unknown product',
    brand: product.brands || '',
    serving_size: product.serving_size || '100 g',
    calories: Number(nutriments['energy-kcal_serving'] ?? nutriments['energy-kcal_100g'] ?? 0),
    protein: Number(nutriments.proteins_serving ?? nutriments.proteins_100g ?? 0),
    carbs: Number(nutriments.carbohydrates_serving ?? nutriments.carbohydrates_100g ?? 0),
    fat: Number(nutriments.fat_serving ?? nutriments.fat_100g ?? 0),
    source: 'openfoodfacts'
  };

  memoryCache.set(barcode, normalized);
  db.prepare(`
    INSERT INTO food_cache (barcode, payload, fetched_at)
    VALUES (?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(barcode) DO UPDATE SET payload = excluded.payload, fetched_at = CURRENT_TIMESTAMP
  `).run(barcode, JSON.stringify(normalized));

  return normalized;
}
