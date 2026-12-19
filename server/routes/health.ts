import { Router } from 'express';

export const healthRouter = Router();

/** GET /api/health */
healthRouter.get('/', (_req, res) => {
  res.json({ ok: true, uptime: process.uptime(), timestamp: new Date().toISOString() });
});