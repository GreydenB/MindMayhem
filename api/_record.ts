import { getSql } from './_db.js';
import { GAME_MAP } from '../src/engine/categories.js';
import { evaluateNextTier, sessionFcr } from '../src/engine/scoring.js';
import { migrateRecords, migrateTiers } from '../src/engine/migration.js';
import { masteryTier } from '../src/engine/tiers.js';
import { registry } from '../src/play/registry.js';
import { kingdomRules } from '../src/play/rules/Kingdom.js';
import type { PlayEvent } from '../src/play/engine.js';
import { receipt, verifyReplay, type Receipt } from './_replay.js';
import { reply } from './_auth.js';
import { complete, expeditionScore, type Journal } from '../src/play/journal.js';
import type { GameSessionOutput, PlayRecord } from '../src/types/game';

export function storedRecords(rows: Record<string, any>[]) {
  return migrateRecords(
    rows.map((r) => ({
      id: r.personal ? r.id.slice(('local/' + r.username + '/').length) : r.id,
      gameId: r.game_id,
      category: r.category,
      timestamp: Number(r.ts),
      rawScore: Number(r.raw_score),
      accuracy: Number(r.accuracy),
      levelReached: Number(r.level_reached),
      tierPlayed: Number(r.tier_played),
      avgResponseMs: r.avg_response_ms == null ? undefined : Number(r.avg_response_ms),
      summary: r.summary,
      fcr: 0,
      completed: r.completed ?? undefined,
    })),
  );
}
export async function begin(username: string, gameId: string, reduced = false) {
  if (typeof gameId !== 'string' || !Object.hasOwn(registry, gameId) || !GAME_MAP[gameId].implemented ||
      typeof reduced !== 'boolean') return new Response(null, { status: 400 });
  const sql = getSql();
  const seed = crypto.randomUUID(), now = Date.now();
  const [profile] = await sql`SELECT ranked_tiers,game_tiers,untimed FROM mm_profiles WHERE username=${username}`;
  if (!profile) return new Response(null, { status: 404 });
  const rules = registry[gameId];
  const untimed = !!profile.untimed && (!rules.duration || !!rules.rounds);
  const reducedMotion = gameId === 'pack-and-fold' && reduced;
  const tiers = untimed || reducedMotion ? profile.game_tiers : profile.ranked_tiers;
  const tier = migrateTiers(tiers)[gameId] ?? 1;
  const initial = receipt([], now);
  const [created] = await sql`INSERT INTO mm_sessions(seed,username,game_id,tier,started,untimed,reduced,receipt)
    SELECT ${seed},${username},${gameId},${tier},${now},${untimed},${reducedMotion},${JSON.stringify(initial)}::jsonb
    WHERE mm_has_capacity('session',${username},1) RETURNING seed`;
  if (!created) return reply({ error: 'Too many open games.' }, 429);
  return reply({ seed, tier, untimed, reduced: reducedMotion, challenge: initial.token });
}

const invalid = () => new Response(null, { status: 422 });
const lifetime = 7 * 86400000;

async function duplicate(username: string, gameId: string, id: string) {
  const sql = getSql();
  const [saved] = await sql`SELECT id FROM mm_records
    WHERE id=${id} AND username=${username} AND game_id=${gameId}`;
  return saved ? reply({ ok: true, duplicate: true }) : invalid();
}

export async function observe(username: string, body: { seed: string; challenge: string; events: PlayEvent[] }) {
  if (typeof body.seed !== 'string' || body.seed.length !== 36 || !Array.isArray(body.events)) return invalid();
  const sql = getSql(), now = Date.now();
  const [session] = await sql`SELECT * FROM mm_sessions WHERE seed=${body.seed} AND username=${username}
    AND started>=${now - lifetime} AND NOT untimed AND NOT reduced`;
  const prior = session?.receipt as Receipt | undefined;
  if (!prior || body.challenge !== prior.token || body.events.length <= prior.count) return invalid();
  const elapsed = now - Number(session.started);
  const checked = verifyReplay(session.game_id, registry[session.game_id], body.seed, session.tier,
    body.events, elapsed, {}, prior, now);
  if (checked?.newRounds !== 1) return invalid();
  const next = receipt(body.events, now);
  const [updated] = await sql`UPDATE mm_sessions SET receipt=${JSON.stringify(next)}::jsonb
    WHERE seed=${body.seed} AND username=${username} AND receipt->>'token'=${prior.token} RETURNING seed`;
  return updated ? reply({ challenge: next.token }) : invalid();
}

export async function settle(username: string, input: PlayRecord) {
  const sql = getSql(),
    now = Date.now(),
    { gameId, proof } = input;
  let ranked = true;
  let token: string | null = null;
  if (typeof gameId !== 'string' || !Object.hasOwn(GAME_MAP, gameId) || !proof || typeof proof !== 'object') return invalid();
  const game = GAME_MAP[gameId];
  let output: GameSessionOutput | undefined;
  let tier: number, id: string;
  if ('seed' in proof && Object.hasOwn(registry, gameId)) {
    if (typeof proof.seed !== 'string' || proof.seed.length !== 36) return invalid();
    id = proof.seed;
    const [session] =
      await sql`SELECT * FROM mm_sessions WHERE seed=${id} AND username=${username} AND game_id=${gameId}`;
    if (!session) return duplicate(username, gameId, id);
    tier = Number(session.tier);
    const elapsed = now - Number(session.started);
    const prior = session.receipt as Receipt | null;
    if (!prior || elapsed > lifetime || proof.elapsed > elapsed ||
        (proof.untimed ?? false) !== session.untimed || (proof.reduced ?? false) !== session.reduced)
      return invalid();
    ranked = !session.untimed && !session.reduced;
    token = prior.token;
    if (ranked && proof.challenge !== token) return invalid();
    const rules = gameId === 'pack-and-fold' ? kingdomRules(session.reduced) : registry[gameId];
    const checked = verifyReplay(gameId, rules, id, tier, proof.events, proof.elapsed,
      { untimed: session.untimed, personal: !ranked }, prior, now);
    if (!checked || (ranked && checked.newRounds)) return invalid();
    output = checked.run.result;
  } else if ('rev' in proof && gameId === 'expedition' && Number.isSafeInteger(proof.rev)) {
    const [row] = await sql`SELECT state FROM mm_expeditions WHERE owner=${'player/' + username}`;
    if (!row || proof.rev !== row.state.rev) return invalid();
    const journal = row.state as Journal;
    if (proof.day !== journal.start || !journal.claimed || !complete(journal)) return invalid();
    tier = journal.tier ?? 1;
    output = expeditionScore(journal, tier);
    id = gameId + ':' + username + ':' + journal.start;
  } else return invalid();
  if (
    !output ||
    !Number.isFinite(output.score) ||
    !Number.isFinite(output.accuracy) ||
    output.accuracy < 0 ||
    output.accuracy > 1
  )
    return invalid();
  const record: PlayRecord = {
    id,
    gameId,
    category: game.category,
    timestamp: now,
    rawScore: output.score,
    accuracy: output.accuracy,
    levelReached: output.levelReached,
    tierPlayed: tier,
    avgResponseMs: output.avgResponseMs,
    summary: output.summary,
    completed: output.completed,
    fcr: 0,
  };
  record.fcr = sessionFcr(record);
  const next = evaluateNextTier(tier, output, game).nextTier;
  // A single write consumes the server's seed, inserts at most one record
  // and advances only this game's tier. A retry cannot advance it twice.
  const [saved] = await sql`WITH consumed AS (
   DELETE FROM mm_sessions WHERE seed=${id} AND username=${username} AND receipt->>'token'=${token} RETURNING seed
 ), inserted AS (
   INSERT INTO mm_records(id,username,game_id,category,ts,raw_score,accuracy,level_reached,tier_played,avg_response_ms,summary,completed,ranked)
   SELECT ${id},${username},${gameId},${game.category},${now},${record.rawScore},${record.accuracy},${record.levelReached},${tier},${record.avgResponseMs ?? null},${record.summary},${record.completed ?? null},${ranked}
   WHERE ${!!game.persistent}::boolean OR EXISTS(SELECT 1 FROM consumed)
   ON CONFLICT(id) DO NOTHING RETURNING id
 )
 UPDATE mm_profiles SET
   ranked_tiers=CASE WHEN ${ranked} THEN ranked_tiers || jsonb_build_object(${gameId}::text,
     GREATEST(COALESCE((ranked_tiers->>${gameId}::text)::int, 1), ${next}::int)) ELSE ranked_tiers END,
   game_tiers=CASE WHEN ${ranked} THEN game_tiers ELSE game_tiers || jsonb_build_object(${gameId}::text,
     GREATEST(COALESCE((game_tiers->>${gameId}::text)::int, 1), ${next}::int)) END,
   total_plays=total_plays+1,updated_at=NOW()
 WHERE username=${username} AND EXISTS(SELECT 1 FROM inserted) RETURNING game_tiers,ranked_tiers`;
  if (!saved) return duplicate(username, gameId, id);
  return reply({ ok: true, record, ranked,
    nextTier: masteryTier((ranked ? saved.ranked_tiers : saved.game_tiers)[gameId]) });
}

// Imported history is only for personal display. It has no authority over any tier.
export async function importLocal(username: string, items: PlayRecord[]) {
  if (!Array.isArray(items) || items.length > 100) return new Response(null, { status: 400 });
  if (!items.length) return Response.json({ ok: true });
  const rows = migrateRecords(items).filter(
    (r) =>
      typeof r.id === 'string' &&
      r.id.length <= 180 &&
      Number.isSafeInteger(r.timestamp) &&
      r.timestamp >= 0 &&
      r.timestamp <= Date.now() + 60000 &&
      Number.isSafeInteger(r.levelReached) &&
      r.levelReached >= 0 &&
      r.levelReached <= 100000 &&
      r.tierPlayed <= 100000 &&
      Math.abs(r.rawScore) <= 1e7 &&
      r.summary.length <= 1000 &&
      (r.completed === undefined || typeof r.completed === 'boolean'),
  ).map(({ proof, synced, avgResponseMs, ...fields }) => fields);
  if (rows.length !== items.length) return new Response(null, { status: 400 });
  const sql = getSql();
  const prefix = 'local/' + username + '/';
  const [result] = await sql`WITH pending AS MATERIALIZED (
    SELECT ${prefix}::text || id AS key, * FROM jsonb_to_recordset(${JSON.stringify(rows)}::jsonb)
      AS data(id text,"gameId" text,category text,"timestamp" bigint,"rawScore" float,
        accuracy float,"levelReached" int,"tierPlayed" int,summary text,completed boolean)
    WHERE NOT EXISTS (SELECT FROM mm_records r WHERE r.id=${prefix}::text || data.id)
  ), allowed AS MATERIALIZED (
    SELECT CASE WHEN count(*)=0 THEN true ELSE mm_has_capacity('import',${username},count(*)::int) END AS ok
    FROM pending
  ), saved AS (
    INSERT INTO mm_records(id,username,game_id,category,ts,raw_score,accuracy,level_reached,tier_played,summary,personal,completed)
    SELECT key,${username},"gameId",category,"timestamp","rawScore",accuracy,"levelReached","tierPlayed",summary,true,completed
    FROM pending WHERE (SELECT ok FROM allowed)
    ON CONFLICT(id) DO NOTHING
  ) SELECT ok FROM allowed`;
  return result.ok ? Response.json({ ok: true }) : Response.json({ error: 'Personal history limit reached.' }, { status: 429 });
}
