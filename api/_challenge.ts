import { getSql } from './_db.js';
import { manifest, type Manifest } from '../src/play/daily.js';
export async function getManifest(date: string): Promise<Manifest> {
  const sql = getSql();
  const load = async () => (await sql`SELECT data FROM mm_daily WHERE day=${date}`)[0]?.data;
  const found = await load();
  if (found) return found;
  const data = manifest(date);
  await sql`INSERT INTO mm_daily(day,data) VALUES (${date},${JSON.stringify(data)}::jsonb) ON CONFLICT(day) DO NOTHING`;
  return load();
}
