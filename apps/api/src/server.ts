import express from 'express';
import cors from 'cors';
import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load environment variables from project root
config({ path: '../../.env' });

console.log('ANTHROPIC_API_KEY loaded:', !!process.env.ANTHROPIC_API_KEY);

// Validate required environment variables
if (!process.env.ANTHROPIC_API_KEY) {
  console.error('❌ ANTHROPIC_API_KEY is required but not found in environment variables');
  console.error('Please set ANTHROPIC_API_KEY in your .env file');
  process.exit(1);
}

if (!process.env.DATABASE_URL) {
  console.error('❌ DATABASE_URL is required but not found in environment variables');
  console.error('Please set DATABASE_URL in your .env file');
  process.exit(1);
}

import pluginsRoutes from './routes/plugins.routes.js';
import aiRoutes from './routes/ai.routes.js';
import uiRoutes from './routes/ui.routes.js';

const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }));

app.get('/health', (_, res) => res.json({ ok: true }));

// Debug endpoint to check environment variables
app.get('/debug/env', (req, res) => {
  res.json({
    hasAnthropicKey: !!process.env.ANTHROPIC_API_KEY,
    keyLength: process.env.ANTHROPIC_API_KEY?.length || 0,
    keyPrefix: process.env.ANTHROPIC_API_KEY?.substring(0, 10) || 'undefined'
  });
});


app.use('/', pluginsRoutes);
app.use('/', aiRoutes);
app.use('/', uiRoutes);

const port = Number(process.env.PORT || 8787);
app.listen(port, () => console.log(`API listening on :${port}`));