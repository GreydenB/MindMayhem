import { neon } from '@neondatabase/serverless';

// Vite's local API adapter supplies an isolated PostgreSQL connection during development.
let local: ReturnType<typeof neon<false, false>> | undefined;
export function setDevelopmentSql(sql: ReturnType<typeof neon<false, false>>) {
  local = sql;
}
export function getSql() {
  if (local) return local;
  const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
  if (!url) {
    throw new Error('Missing DATABASE_URL or POSTGRES_URL environment variable');
  }
  return neon(url);
}

let initializing: Promise<void> | undefined;

export function ensureSchema() {
  return (initializing ??= createSchema().catch((error) => {
    initializing = undefined;
    throw error;
  }));
}
async function createSchema() {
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
  // Existing raw plays stay intact. Legacy aggregate and per-play CPI columns
  // are deliberately ignored by the new scoring engine.
  await sql`ALTER TABLE mm_profiles ADD COLUMN IF NOT EXISTS training_preferences JSONB NOT NULL DEFAULT '[]'`;
  await sql`ALTER TABLE mm_profiles ADD COLUMN IF NOT EXISTS untimed BOOLEAN NOT NULL DEFAULT false`;
  await sql`ALTER TABLE mm_profiles ADD COLUMN IF NOT EXISTS tutorials JSONB NOT NULL DEFAULT '{}'`;
  await sql`ALTER TABLE mm_records ADD COLUMN IF NOT EXISTS personal BOOLEAN NOT NULL DEFAULT false, ADD COLUMN IF NOT EXISTS completed boolean, ALTER COLUMN cpi SET DEFAULT 0`;
  await sql`CREATE TABLE IF NOT EXISTS mm_training(
    username TEXT REFERENCES mm_profiles(username) ON DELETE CASCADE,day INTEGER NOT NULL,
    games JSONB NOT NULL,PRIMARY KEY(username,day))`;
  await sql`CREATE TABLE IF NOT EXISTS mm_sessions(
    seed TEXT PRIMARY KEY,username TEXT NOT NULL REFERENCES mm_profiles(username) ON DELETE CASCADE,
    game_id TEXT NOT NULL,tier INTEGER NOT NULL,started BIGINT NOT NULL)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_mm_sessions_user ON mm_sessions(username,started)`;
  await sql`CREATE TABLE IF NOT EXISTS mm_daily(day TEXT PRIMARY KEY,data JSONB NOT NULL)`;
  await sql`CREATE TABLE IF NOT EXISTS mm_attempts(
    day TEXT REFERENCES mm_daily(day), username TEXT REFERENCES mm_profiles(username),
    game TEXT, version TEXT NOT NULL, started BIGINT NOT NULL, events JSONB NOT NULL DEFAULT '[]',
    result JSONB, PRIMARY KEY(day,username,game)
  )`;
  await sql`ALTER TABLE mm_attempts ADD COLUMN IF NOT EXISTS elapsed_ms BIGINT, ADD COLUMN IF NOT EXISTS clock_origin BIGINT`;
  await sql`CREATE INDEX IF NOT EXISTS mm_attempt_history ON mm_attempts(username,day DESC)`;
  await sql`CREATE TABLE IF NOT EXISTS mm_expeditions(owner TEXT PRIMARY KEY,state JSONB NOT NULL)`;
  await sql`CREATE TABLE IF NOT EXISTS mm_albums(username TEXT PRIMARY KEY REFERENCES mm_profiles(username),state JSONB NOT NULL)`;
}

export function normalizeUsername(raw: string): string | null {
  const cleaned = raw.trim().toLowerCase().replace(/\s+/g, '_');
  if (!/^[a-z0-9_-]{2,24}$/.test(cleaned)) return null;
  return cleaned;
}
