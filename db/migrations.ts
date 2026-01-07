import { db } from "./client";

// Simple migration runner (Drizzle still used for queries + schema typing)
export async function runMigrations() {
  // Create table (idempotent)
  await db.run(`
    CREATE TABLE IF NOT EXISTS subscriptions (
      id TEXT PRIMARY KEY NOT NULL,
      provider_id TEXT,
      name TEXT NOT NULL,
      description TEXT,
      price_cents INTEGER NOT NULL DEFAULT 0,
      color TEXT NOT NULL DEFAULT '#FFFFFF',
      remind_day INTEGER,
      icon_type TEXT NOT NULL DEFAULT 'ion',
      icon_value TEXT NOT NULL DEFAULT 'pricetag-outline',
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
  `);
}
