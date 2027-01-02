import { legacyRules } from '../src/play/rules/Shapesmith.js';
import { getSql, ensureSchema, normalizeUsername } from './_db.js';
import { owns, peers, unauthorized } from './_auth.js';
import { dailyWindow, getManifest } from './_challenge.js';
import {
  canReplay,
  editionKey,
  dailyOutcome,
  version as latest,
  type Manifest,
  type Slot,
  type Outcome,
} from '../src/play/daily.js';
import type { PlayEvent } from '../src/play/engine.js';
import { receipt, verifyReplay, type Receipt } from './_replay.js';
import { registry } from '../src/play/registry.js';
const reply = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } });
const failure = (error: string, status = 400) => reply({ error }, status);
const utc = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const dayLength = 86400000;
const currentVersion = (v: { rulesVersion: number; scoringVersion: number }) =>
  v.rulesVersion + '.' + v.scoringVersion;

const slotVersion = (m: Manifest, game: string) => (canReplay(m, game) ? currentVersion(m) : latest);

// Older releases could post an automatic zero just by opening Resume.
// Only legacy timed rows without a single input qualify for recovery.
function emptyTimeout(
  row: { elapsed_ms?: unknown; result?: { raw: number }; untouched?: boolean },
  game: string,
) {
  return row.elapsed_ms === null && row.result?.raw === 0 && row.untouched && !!registry[game]?.duration;
}

export async function GET(request: Request) {
  try {
    const user = normalizeUsername(new URL(request.url).searchParams.get('username') ?? '');
    if (user && !(await owns(request, user))) return unauthorized();
    await ensureSchema();
    const sql = getSql(),
      now = Date.now(),
      { date, reset } = dailyWindow(now),
      key = editionKey(date);
    const m = await getManifest(date),
      v = currentVersion(m);
    const attempts = user
      ? await sql`SELECT game,version,result,elapsed_ms,events='[]'::jsonb AS untouched
                  FROM mm_attempts WHERE username=${user} AND day=${key}`
      : [];
    const slots = m.slots.map(({ seed, ...slot }) => {
      const attempt = attempts.find((a) => a.game === slot.id);
      const version = slotVersion(m, slot.id);
      const recover = attempt && emptyTimeout(attempt, slot.id);
      return {
        ...slot,
        guestSeed: user ? undefined : seed,
        version,
        started: !!attempt && !recover && (attempt.version === version || !!attempt.result),
        outcome: recover ? null : (attempt?.result ?? null),
      };
    });
    // Completing more than one edition on the same date earns one streak day.
    const dates = user
      ? await sql`SELECT left(day, 10) AS completed FROM mm_attempts
            WHERE username=${user} AND result IS NOT NULL AND day<${key}
            GROUP BY day HAVING count(*)=5`
      : [];
    const completed = new Set(dates.map((row) => row.completed));
    let streak = slots.every((s) => s.outcome) || completed.has(date) ? 1 : 0;
    for (let i = 1; completed.has(utc(Date.parse(date) - dayLength * i)); i++) streak++;
    const timed = m.slots.filter((s) => registry[s.id]?.duration).map((s) => s.id);
    const day = { date, version: v, now, reset, slots, streak };
    if (!user) return reply({ ...day, leaders: [] });
    const players = await peers(user);
    const finished = slots.every(s => s.outcome);
    const games = m.slots.map(s => s.id);
    // Named totals always use the friend boundary, even after finishing.
    const leaders = await sql`SELECT a.username,p.avatar,sum((result->>'points')::int)::int AS total
      FROM mm_attempts a JOIN mm_profiles p USING(username)
      WHERE day=${key} AND result IS NOT NULL AND game=ANY(${games}::text[])
        AND a.username=ANY(${players}::text[])
        AND NOT (elapsed_ms IS NULL AND events='[]'::jsonb AND result->>'raw'='0' AND game=ANY(${timed}::text[]))
      GROUP BY a.username,p.avatar HAVING count(*)=5 ORDER BY total DESC,a.username`;
    let comparison;
    if (finished) {
      // Publish just once per edition. Concurrent readers can only see the
      // winning snapshot, never intermediate cohorts or exact moments.
      await sql`WITH totals AS (
        SELECT sum((result->>'points')::int) AS total FROM mm_attempts
        WHERE day=${key} AND result IS NOT NULL AND game=ANY(${games}::text[])
          AND NOT (elapsed_ms IS NULL AND events='[]'::jsonb AND result->>'raw'='0' AND game=ANY(${timed}::text[]))
          AND EXISTS (SELECT FROM mm_daily WHERE day=${key} AND benchmark IS NULL)
        GROUP BY username HAVING count(*)=5
      ), snapshot AS (
        SELECT jsonb_build_object('mean',10*round(avg(total)/10),
          'deviation',10*round(stddev_pop(total)/10)) AS stats FROM totals HAVING count(*)>=25
      ) UPDATE mm_daily SET benchmark=snapshot.stats FROM snapshot
        WHERE day=${key} AND benchmark IS NULL`;
      const [row] = await sql`SELECT benchmark FROM mm_daily WHERE day=${key}`;
      comparison = row?.benchmark ?? undefined;
    }
    return reply({ ...day, leaders, comparison });
  } catch {
    return failure('Could not load the daily games. Reconnect to try again.', 503);
  }
}
export async function POST(request: Request) {
  try {
    const { username, game, date, events, action, elapsed: played, session, challenge, untimed, reduced } = await request.json();
    if (untimed !== undefined || reduced !== undefined) return failure('Daily Five has fixed timing.');
    const user = typeof username === 'string' && normalizeUsername(username);
    if (!user || !['start', 'save', 'pause', 'finish'].includes(action))
      return failure('Select a profile and a daily game.');
    if (!(await owns(request, user))) return unauthorized();
    const sql = getSql(),
      now = Date.now();
    if (date !== dailyWindow(now).date)
      return reply({ error: 'The daily games have reset.', reset: true }, 409);
    const key = editionKey(date);
    const m = await getManifest(date);
    const slot = m.slots.find((s) => s.id === game);
    if (!slot || !Object.hasOwn(registry, game))
      return reply({ error: 'Refresh today’s lineup.', reset: true }, 409);
    // A frozen lineup can outlive a rules change. Upgrade only the affected
    // slot. Keep the published seed, tier and target, never mix input formats.
    const version = slotVersion(m, game);
    const rulesVersion = Number(version.split('.')[0]);
    if (action === 'start') {
      await sql`INSERT INTO mm_attempts(day,username,game,version,started,elapsed_ms,clock_origin)
        SELECT ${key},username,${game},${version},${now},0,${now} FROM mm_profiles WHERE username=${user}
        ON CONFLICT(day,username,game) DO NOTHING`;
    }
    const [row] =
      await sql`SELECT version, started, events, result, receipt, elapsed_ms, clock_origin,events='[]'::jsonb AS untouched
      FROM mm_attempts WHERE day=${key} AND username=${user} AND game=${game}`;
    if (!row) return failure('Sign in again to play.', 403);
    const recover = emptyTimeout(row, game);
    if (row.result && !recover) return reply({ result: row.result });
    const rules = slot.id === 'shapesmith' && rulesVersion < 6 ? legacyRules : registry[slot.id];
    const mode = { daily: true, version: rulesVersion };
    // A legacy checkpoint can only resume if it would have passed the
    // current first checkpoint. Restart unverifiable unfinished attempts.
    const legacyTime = Number(row.elapsed_ms ?? row.events.at(-1)?.[0] ?? 0);
    const replace = row.version !== version || recover ||
      (!row.receipt && row.events.length > 0 && (legacyTime > now - Number(row.started) ||
        !verifyReplay(game, rules, slot.seed, slot.level, row.events, legacyTime,
          mode, receipt([], Number(row.started)), now)));
    const history: PlayEvent[] = replace ? [] : row.events;
    // Pre-pause rows have no elapsed time. Their last input is the last
    // known point of play, irrespective of how long the tab was closed.
    const checkpoint = replace ? 0 : legacyTime;
    let elapsed = checkpoint;
    let log = history;
    const prior: Receipt = !replace && row.receipt ? row.receipt : receipt(history, Number(row.started));
    if (action !== 'start') {
      if (
        replace ||
        (row.clock_origin === null && row.elapsed_ms !== null) ||
        session !== Number(row.clock_origin)
      )
        return failure('Resume the saved attempt to continue.', 409);
      const limit = Math.max(checkpoint, Date.now() - Number(row.clock_origin ?? row.started));
      // The client can stop the clock before network transit, but never
      // claim more play time than has actually passed on the server.
      if (played !== undefined && (!Number.isSafeInteger(played) || played < 0))
        return failure('Invalid play time.', 409);
      elapsed = Math.max(checkpoint, Math.min(played ?? limit, limit));
      if (challenge !== prior.token || !Array.isArray(events) ||
          (events.length > history.length && events[history.length]?.[0] < checkpoint))
        return failure('Resume your latest saved attempt.', 409);
      log = events;
    }
    const checked = verifyReplay(game, rules, slot.seed, slot.level, log, elapsed, mode, prior, now);
    if (!checked) return failure('Invalid input or clock. Reopen to resume.', 409);
    const next = log.length !== history.length ? receipt(log, checked.newRounds ? now : prior.at) : prior;
    const output = checked.run.result;
    const result = output && (action === 'finish' || action === 'start') ? dailyOutcome(slot, output) : null;
    const origin =
      action === 'start' && !result
        ? now - checkpoint
        : action === 'pause' || result
          ? null
          : (row.clock_origin ?? row.started);
    const saved = await sql`UPDATE mm_attempts SET version=${version},receipt=${JSON.stringify(next)}::jsonb,events=${JSON.stringify(log)}::jsonb,
      result=${result ? JSON.stringify(result) : null}::jsonb, elapsed_ms=${elapsed},clock_origin=${origin}
      WHERE day=${key} AND username=${user} AND game=${game} AND version=${row.version}
        AND receipt IS NOT DISTINCT FROM ${row.receipt ? JSON.stringify(row.receipt) : null}::jsonb
        AND events=${JSON.stringify(row.events)}::jsonb
        AND result IS NOT DISTINCT FROM ${row.result ? JSON.stringify(row.result) : null}::jsonb
        AND elapsed_ms IS NOT DISTINCT FROM ${row.elapsed_ms}::bigint
        AND clock_origin IS NOT DISTINCT FROM ${row.clock_origin}::bigint
      RETURNING game`;
    if (!saved.length && action === 'start') {
      const [current] = await sql`SELECT receipt,events,elapsed_ms,clock_origin FROM mm_attempts
        WHERE day=${key} AND username=${user} AND game=${game} AND result IS NULL AND version=${version}`;
      if (current?.receipt && current.clock_origin != null)
        return reply({ rulesVersion, seed: slot.seed, events: current.events, elapsed: Number(current.elapsed_ms),
          session: Number(current.clock_origin), challenge: current.receipt.token });
    }
    if (!saved.length) return failure('Your attempt changed. Reopen to resume.', 409);
    if (result) return reply({ result });
    if (action === 'start')
      return reply({ rulesVersion, seed: slot.seed, events: log, elapsed, session: origin, challenge: next.token });
    return reply({ count: log.length, challenge: next.token });
  } catch {
    return failure('Could not sync this attempt. Reconnect to resume.', 503);
  }
}
