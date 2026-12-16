import { Pool } from "pg";

let pool;

export function getDbPool() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL ist nicht gesetzt.");
  }

  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
    });
  }

  return pool;
}

export async function ensureOrdersTable() {
  const db = getDbPool();
  await db.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      discord_tag TEXT NOT NULL,
      mode TEXT NOT NULL,
      current_rank TEXT NOT NULL,
      target_rank TEXT NOT NULL,
      gc_reward BOOLEAN NOT NULL DEFAULT FALSE,
      total_price NUMERIC(10, 2) NOT NULL,
      psc_code TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}
