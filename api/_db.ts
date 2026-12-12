import { neon } from '@neondatabase/serverless';

export function getSql() {
  const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
  if (!url) {
    throw new Error('Missing DATABASE_URL or POSTGRES_URL environment variable');
  }
  return neon(url);
}

let schemaInitialized = false;

export async function ensureSchema() {
  if (schemaInitialized) return;
  const sql = getSql();
  await sql`
    CREATE TABLE IF NOT EXISTS mm_profiles (
      username TEXT PRIMARY KEY,
      display_name TEXT NOT NULL,
      game_tiers JSONB NOT NULL DEFAULT '{}'::jsonb,
      overall_cpi INTEGER,
      brain_quotient INTEGER,
      category_cpis JSONB NOT NULL DEFAULT '{}'::jsonb,
      total_plays INTEGER NOT NULL DEFAULT 0,
      sound_enabled BOOLEAN NOT NULL DEFAULT true,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS mm_records (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL REFERENCES mm_profiles(username) ON DELETE CASCADE,
      game_id TEXT NOT NULL,
      category TEXT NOT NULL,
      ts BIGINT NOT NULL,
      raw_score DOUBLE PRECISION NOT NULL,
      cpi INTEGER NOT NULL,
      accuracy DOUBLE PRECISION NOT NULL,
      level_reached INTEGER NOT NULL,
      tier_played INTEGER NOT NULL DEFAULT 1,
      avg_response_ms DOUBLE PRECISION,
      summary TEXT NOT NULL
    )
  `;
  await sql`
    CREATE INDEX IF NOT EXISTS idx_mm_records_user_ts ON mm_records(username, ts DESC)
  `;
  schemaInitialized = true;
}

export function normalizeUsername(raw: string): string | null {
  const cleaned = raw.trim().toLowerCase().replace(/\s+/g, '_');
  if (!/^[a-z0-9_-]{2,24}$/.test(cleaned)) return null;
  return cleaned;
}
