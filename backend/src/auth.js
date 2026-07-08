import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { config } from './config.js';

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Try again later.' }
});

export async function verifyPassword(username, password) {
  if (config.authMode !== 'password') {
    return false;
  }

  if (username !== config.adminUsername) {
    return false;
  }

  if (config.adminPassword) {
    return password === config.adminPassword;
  }

  if (!config.adminPasswordHash) {
    return false;
  }

  return bcrypt.compare(password, config.adminPasswordHash);
}

export function createToken() {
  return jwt.sign({ role: 'admin' }, config.jwtSecret, { expiresIn: config.tokenTtl });
}

export function requireAuth(req, res, next) {
  if (config.authMode === 'proxy') {
    return next();
  }

  const authHeader = req.headers.authorization || '';
  const [, token] = authHeader.split(' ');
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    jwt.verify(token, config.jwtSecret);
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

export function requireHealthSyncAuth(req, res, next) {
  const syncToken = req.get('x-health-sync-token') || req.query.token;
  if (config.healthSyncToken && syncToken === config.healthSyncToken) {
    return next();
  }

  return requireAuth(req, res, next);
}
