import { Router } from 'express';
export default Router()
  .get('/plugins', async (_req, res) => res.json([]))
  .get('/plugins/:slug', async (_req, res) => res.json({}))
  .post('/plugins/:slug/test', async (_req, res) => res.json({ ok: true }))
  .post('/plugins/:slug/rate', async (_req, res) => res.json({ ok: true }));