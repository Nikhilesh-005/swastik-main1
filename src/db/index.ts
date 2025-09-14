// src/db/index.ts
import * as pg from 'pg';
import { drizzle as drizzleNeon } from 'drizzle-orm/neon-http';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('Missing DATABASE_URL in environment');
}

// Use namespace import to avoid "Pool defined multiple times" issues
const pool = new pg.Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
});

export const db = drizzleNeon(connectionString);

const defaultExport = {
  query: (text: string, params?: any[]) => pool.query(text, params),
  pool,
  drizzle: db,
};

export default defaultExport;
export { pool as dbPool, db as drizzleDb };
