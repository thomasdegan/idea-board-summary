import pg from 'pg';
import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load environment variables from project root
config({ path: '../../../.env' });

// Parse DATABASE_URL into connection config to avoid SASL issues
const parseDatabaseUrl = (url: string) => {
  const urlObj = new URL(url);
  return {
    host: urlObj.hostname,
    port: parseInt(urlObj.port) || 5432,
    database: urlObj.pathname.slice(1),
    user: urlObj.username,
    password: urlObj.password,
    ssl: false
  };
};

const databaseUrl = process.env.DATABASE_URL || 'postgresql://idea_board:ideaboard@localhost:5432/idea_board';
if (!databaseUrl) {
  throw new Error('DATABASE_URL environment variable is required');
}

export const pool = new pg.Pool(parseDatabaseUrl(databaseUrl));
export const query = (text: string, params?: any[]) => pool.query(text, params);