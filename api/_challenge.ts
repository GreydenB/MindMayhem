import { getSql } from './_db.js';
import { dailyZone, editionKey, manifest, type Manifest } from '../src/play/daily.js';

const hour = 3_600_000;
const day = 24 * hour;
const centralHour = new Intl.DateTimeFormat('en-US', {
  timeZone: dailyZone,
  hour: 'numeric',
  hourCycle: 'h23',
});
// At 06:00 UTC Chicago is at midnight or 1 am. Resolve each midnight
// independently so spring and fall editions last 23 and 25 hours.
function midnightCentral(utcDate: number) {
  const standard = utcDate + 6 * hour;
  return standard - Number(centralHour.format(standard)) * hour;
}
export function dailyWindow(now: number) {
  const utcDate = Math.floor(now / day) * day;
  const midnight = midnightCentral(utcDate);
  const beforeMidnight = now < midnight;
  return {
    date: new Date(beforeMidnight ? utcDate - day : utcDate).toISOString().slice(0, 10),
    reset: beforeMidnight ? midnight : midnightCentral(utcDate + day),
  };
}

export async function getManifest(date: string): Promise<Manifest> {
  const sql = getSql();
  const key = editionKey(date);
  const load = async () => (await sql`SELECT data FROM mm_daily WHERE day=${key}`)[0]?.data;
  const found = await load();
  if (found) return found;
  const data = manifest(date);
  await sql`INSERT INTO mm_daily(day,data) VALUES (${key},${JSON.stringify(data)}::jsonb) ON CONFLICT(day) DO NOTHING`;
  return load();
}
