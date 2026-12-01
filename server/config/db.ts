import path from 'node:path';
import dotenv from 'dotenv';
import pg from 'pg';

dotenv.config({ path: path.join(import.meta.dirname, '../.env') });

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 10000,
});

export const query = <R extends pg.QueryResultRow = any>(text: string, params?: unknown[]) => pool.query<R>(text, params);
