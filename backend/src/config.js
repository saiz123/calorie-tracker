import dotenv from 'dotenv';

dotenv.config();

const required = ['JWT_SECRET'];
for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

if (!process.env.HEALTH_SYNC_TOKEN && process.env.AUTH_MODE !== 'proxy') {
  console.warn('HEALTH_SYNC_TOKEN is not set; /api/health-sync will only accept logged-in JWT requests.');
}

export const config = {
  port: Number(process.env.PORT || 3001),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  authMode: process.env.AUTH_MODE || 'password',
  adminUsername: process.env.ADMIN_USERNAME || 'admin',
  adminPassword: process.env.ADMIN_PASSWORD || '',
  adminPasswordHash: process.env.ADMIN_PASSWORD_HASH || '',
  jwtSecret: process.env.JWT_SECRET,
  tokenTtl: process.env.JWT_TTL || '7d',
  healthSyncToken: process.env.HEALTH_SYNC_TOKEN || '',
  openFoodFactsBaseUrl: process.env.OPENFOODFACTS_BASE_URL || 'https://world.openfoodfacts.org/api/v2',
  dbPath: process.env.DB_PATH || '/app/data/calorie-tracker.db'
};
