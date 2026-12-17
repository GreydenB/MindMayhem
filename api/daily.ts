import { getSql, ensureSchema, normalizeUsername } from './_db.js';
import { getManifest } from './_challenge.js';
import { normalize, version as latestVersion, type Slot, type Outcome } from '../src/play/daily.js';
import { Run, type PlayEvent } from '../src/play/engine.js';
import { registry } from '../src/play/registry.js';
const reply = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } });
const failure = (error: string, status = 400) => reply({ error }, status);
const utc = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const dayLength = 86400000;
const currentVersion = (v: { rulesVersion: number; scoringVersion: number }) =>
  v.rulesVersion + '.' + v.scoringVersion;

export async function GET(request: Request) {
  try {
    const user = normalizeUsername(new URL(request.url).searchParams.get('username') ?? '');
    await ensureSchema();
    const sql = getSql(),
      now = Date.now(),
      date = utc(now),
      reset = Date.parse(date) + dayLength;
    const m = await getManifest(date),
      v = currentVersion(m);
    const attempts = user
      ? await sql`SELECT game,result FROM mm_attempts WHERE username=${user} AND day=${date} AND version=${v}`
      : [];
    const slots = m.slots.map(({ seed, ...slot }) => {
      const attempt = attempts.find((a) => a.game === slot.id);
      return { ...slot, started: !!attempt, outcome: attempt?.result ?? null };
    });
    const dates = user
      ? await sql`SELECT day FROM mm_attempts WHERE username=${user} AND result IS NOT NULL AND day<=${date} GROUP BY day HAVING count(*)=5 ORDER BY day DESC`
      : [];
    let streak = 0;
    const first = dates[0]?.day === date ? Date.parse(date) : Date.parse(date) - dayLength;
    for (const row of dates) {
      if (row.day !== utc(first - dayLength * streak)) break;
      streak++;
    }
    const leaders = await sql`SELECT username,sum((result->>'points')::integer)::int AS total FROM mm_attempts
 WHERE day=${date} AND version=${v} AND result IS NOT NULL GROUP BY username HAVING count(*)=5 ORDER BY total DESC,username LIMIT 10`;
    return reply({ date, version: v, now, reset, slots, streak, leaders });
  } catch {
    return failure('Could not load the daily games. Reconnect to try again.', 503);
  }
}
function valid(events: unknown, elapsed: number): events is PlayEvent[] {
  if (!Array.isArray(events) || events.length > 12000) return false;
  let previous = 0;
  for (const item of events) {
    if (!Array.isArray(item) || item.length !== 2) return false;
    const [t, input] = item;
    if (
      !Number.isSafeInteger(t) ||
      t < previous ||
      t > elapsed ||
      typeof input !== 'string' ||
      input.length > 36
    )
      return false;
    previous = t;
  }
  return true;
}
function replay(slot: Slot, events: PlayEvent[], elapsed: number): Outcome | null {
  const run = new Run(registry[slot.id], slot.seed, slot.level, events);
  run.advance(elapsed);
  const result = run.result;
  if (!result) return null;
  return {
    raw: result.score,
    accuracy: result.accuracy,
    points: normalize(slot, result),
    summary: result.summary,
  };
}
export async function POST(request: Request) {
  try {
    const { username, game, date, events, action } = await request.json();
    const user = typeof username === 'string' && normalizeUsername(username);
    if (!user || !['start', 'save', 'finish'].includes(action))
      return failure('Select a profile and a daily game.');
    await ensureSchema();
    const sql = getSql(),
      now = Date.now();
    if (date !== utc(now)) return failure('The daily games have reset.', 409);
    const m = await getManifest(date);
    const slot = m.slots.find((s) => s.id === game);
    const version = currentVersion(m);
    // A deployment can overlap a previously frozen lineup. Keep unchanged
    // games on their original attempt keys; never reinterpret old inputs.
    const unchanged =
      !['pirates-journey', 'vanguard'].includes(game) &&
      (version === '2.1' ||
        (version === '1.1' && !['reasonable', 'polar-drift', 'plot-line'].includes(game)));
    if (!slot || (version !== latestVersion && !unchanged))
      return failure('This edition is unavailable. The next edition opens at midnight UTC.', 409);
    if (action === 'start') {
      await sql`INSERT INTO mm_attempts(day,username,game,version,started)
 SELECT ${date},username,${game},${version},${now} FROM mm_profiles WHERE username=${user}
 ON CONFLICT(day,username,game) DO NOTHING`;
    }
    const [row] =
      await sql`SELECT started,events,result FROM mm_attempts WHERE day=${date} AND username=${user} AND game=${game} AND version=${version}`;
    if (!row) return failure('Sign in again to play.', 403);
    if (row.result) return reply({ result: row.result });
    const started = Number(row.started),
      elapsed = Math.max(0, Date.now() - started);
    const history: PlayEvent[] = row.events;
    const log = action === 'start' ? history : events;
    if (!valid(log, elapsed)) return failure('Invalid input or clock. Reopen to resume.', 409);
    if (history.length > log.length || history.some(([t, v], i) => log[i][0] !== t || log[i][1] !== v))
      return failure('An attempt is already active. Reopen to resume.', 409);
    // A checkpoint in transit at the deadline may still have a newer batch queued behind it.
    const result = action === 'save' ? null : replay(slot, log, elapsed);
    if (action === 'start' && !result) return reply({ seed: slot.seed, events: history, elapsed });
    // Compare the stored prefix as well as the key, so conflicting tabs cannot replace a successful update.
    const saved =
      await sql`UPDATE mm_attempts SET events=${JSON.stringify(log)}::jsonb,result=${result ? JSON.stringify(result) : null}::jsonb
 WHERE day=${date} AND username=${user} AND game=${game} AND version=${version} AND result IS NULL AND events=${JSON.stringify(history)}::jsonb RETURNING game`;
    if (!saved.length) return failure('Your attempt changed. Reopen to resume.', 409);
    return reply(result ? { result } : { count: log.length });
  } catch {
    return failure('Could not sync this attempt. Reconnect to resume.', 503);
  }
}
