import { getSql } from './_db.js';
import { GAME_MAP } from '../src/engine/categories.js';
import { evaluateNextTier, sessionFcr } from '../src/engine/scoring.js';
import { migrateRecords, migrateTiers } from '../src/engine/migration.js';
import { masteryTier, MAX_TIER } from '../src/engine/tiers.js';
import { registry } from '../src/play/registry.js';
import { kingdomRules } from '../src/play/rules/Kingdom.js';
import { Run } from '../src/play/engine.js';
import { complete, expeditionScore, type Journal } from '../src/play/journal.js';
import type { GameSessionOutput, PlayRecord, Proof } from '../src/types/game';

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
export async function begin(username: string, gameId: string) {
  if (!Object.hasOwn(registry, gameId) || !GAME_MAP[gameId].implemented)
    return new Response(null, { status: 400 });
  const sql = getSql();
  const seed = crypto.randomUUID(),
    now = Date.now();
  const [profile] = await sql`SELECT game_tiers FROM mm_profiles WHERE username=${username}`;
  if (!profile) return new Response(null, { status: 404 });
  const tier = migrateTiers(profile.game_tiers)[gameId] ?? 1;
  await sql`WITH expired AS (DELETE FROM mm_sessions WHERE username=${username} AND started<${now - 7 * 86400000})
   INSERT INTO mm_sessions (seed,username,game_id,tier,started) VALUES(${seed},${username},${gameId},${tier},${now})`;
  return Response.json({ seed, tier });
}

function simulate(gameId: string, tier: number, proof: Extract<Proof, { seed: string }>, maxElapsed: number) {
  const { elapsed, events, seed } = proof;
  if (
    !Number.isSafeInteger(elapsed) ||
    elapsed < 0 ||
    elapsed > maxElapsed + 1500 ||
    !Array.isArray(events) ||
    events.length > 5000
  )
    return;
  let prev = 0;
  for (const event of events) {
    if (
      !Array.isArray(event) ||
      event.length !== 2 ||
      !Number.isSafeInteger(event[0]) ||
      event[0] < prev ||
      event[0] > elapsed ||
      typeof event[1] !== 'string' ||
      event[1].length > 512
    )
      return;
    prev = event[0];
  }
  const rules = gameId === 'pack-and-fold' ? kingdomRules(proof.reduced === true) : registry[gameId];
  try {
    const run = new Run(rules, seed, tier, events, undefined, proof.untimed === true);
    run.advance(elapsed);
    return run.result;
  } catch {
    return;
  }
}

export async function settle(username: string, input: PlayRecord) {
  const sql = getSql(),
    now = Date.now(),
    { gameId, proof } = input;
  const invalid = () => new Response(null, { status: 422 });
  if (!Object.hasOwn(GAME_MAP, gameId) || !proof || typeof proof !== 'object') return invalid();
  const game = GAME_MAP[gameId];
  let output: GameSessionOutput | undefined;
  let tier: number, id: string;
  if ('seed' in proof && Object.hasOwn(registry, gameId)) {
    if (typeof proof.seed !== 'string' || proof.seed.length !== 36) return invalid();
    id = proof.seed;
    const [session] =
      await sql`SELECT tier,started FROM mm_sessions WHERE seed=${id} AND username=${username} AND game_id=${gameId}`;
    if (!session) {
      const [saved] =
        await sql`SELECT id FROM mm_records WHERE id=${id} AND username=${username} AND game_id=${gameId}`;
      return saved ? Response.json({ ok: true, duplicate: true }) : invalid();
    }
    tier = Number(session.tier);
    output = simulate(gameId, tier, proof, now - Number(session.started));
  } else if ('rev' in proof && game.persistent && Number.isSafeInteger(proof.rev)) {
    const [row] =
      gameId === 'expedition'
        ? await sql`SELECT state FROM mm_expeditions WHERE owner=${'player/' + username}`
        : await sql`SELECT state FROM mm_albums WHERE username=${username}`;
    if (!row || proof.rev !== row.state.rev) return invalid();
    if (gameId === 'expedition') {
      const journal = row.state as Journal;
      if (proof.day !== journal.start || !journal.claimed || !complete(journal)) return invalid();
      tier = journal.tier ?? 1;
      output = expeditionScore(journal, tier);
      id = gameId + ':' + username + ':' + journal.start;
    } else {
      if (proof.day !== row.state.day) return invalid();
      tier = row.state.tier ?? 1;
      output = row.state.result;
      id = gameId + ':' + username + ':' + row.state.day;
    }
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
   DELETE FROM mm_sessions WHERE seed=${id} AND username=${username} RETURNING seed
 ), inserted AS (
   INSERT INTO mm_records(id,username,game_id,category,ts,raw_score,accuracy,level_reached,tier_played,avg_response_ms,summary,completed)
   SELECT ${id},${username},${gameId},${game.category},${now},${record.rawScore},${record.accuracy},${record.levelReached},${tier},${record.avgResponseMs ?? null},${record.summary},${record.completed ?? null}
   WHERE ${!!game.persistent}::boolean OR EXISTS(SELECT 1 FROM consumed)
   ON CONFLICT(id) DO NOTHING RETURNING id
 )
 UPDATE mm_profiles SET game_tiers=game_tiers || jsonb_build_object(${gameId}::text,
     GREATEST(COALESCE((game_tiers->>${gameId}::text)::int, 1), ${next}::int)),
   total_plays=total_plays+1,updated_at=NOW()
 WHERE username=${username} AND EXISTS(SELECT 1 FROM inserted) RETURNING game_tiers`;
  return Response.json(saved
    ? { ok: true, record, nextTier: masteryTier(saved.game_tiers[gameId]) }
    : { ok: true, duplicate: true });
}

// Local history predating server replays remains available to its owner.
// It cannot enter the public leaderboard. Only earned promotions can
// restore missing tiers. Never accept a client-supplied tier map.
export async function importLocal(username: string, items: PlayRecord[], more: boolean) {
  if (!Array.isArray(items) || items.length > 100) return new Response(null, { status: 400 });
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
      r.summary.length <= 1000,
  );
  if (rows.length !== items.length) return new Response(null, { status: 400 });
  const sql = getSql();
  const personal = rows.map(r => {
    const rules = registry[r.gameId];
    const paced = rules && (rules.rounds || rules.decisions);
    return { ...r, completed: paced && typeof r.completed === 'boolean' ? r.completed : null };
  });
  await sql`INSERT INTO mm_records(id,username,game_id,category,ts,raw_score,accuracy,level_reached,tier_played,summary,personal,completed)
 SELECT ${'local/' + username + '/'}::text || id,${username}, "gameId",category,"timestamp","rawScore",accuracy,"levelReached","tierPlayed",summary,true,completed
 FROM jsonb_to_recordset(${JSON.stringify(personal)}::jsonb) AS data(id text,"gameId" text,category text,"timestamp" bigint,"rawScore" float, accuracy float,"levelReached" int,"tierPlayed" int,summary text,completed boolean)
 ON CONFLICT(id) DO NOTHING`;
  if (more) return Response.json({ ok: true });
  // Reconstruct adaptive levels for a guest transfer using the same rules.
  // Start from the server's tier so offline promotions also work for existing players.
  const [profile] = await sql`SELECT game_tiers FROM mm_profiles WHERE username=${username}`;
  const earned = migrateTiers(profile?.game_tiers ?? {});
  const imported = storedRecords(
    await sql`SELECT * FROM mm_records WHERE username=${username} AND personal ORDER BY ts,id`,
  );
  for (const r of imported) {
    if (r.gameId === 'expedition') continue;
    const tier = earned[r.gameId] ?? 1;
    if (r.tierPlayed !== tier) continue;
    earned[r.gameId] = evaluateNextTier(tier, { ...r, score: r.rawScore }, GAME_MAP[r.gameId]).nextTier;
  }
  // Merge under the row lock. A delayed upload cannot overwrite a newer win.
  await sql`UPDATE mm_profiles SET game_tiers=game_tiers || COALESCE((
    SELECT jsonb_object_agg(key, LEAST(${MAX_TIER}::int, value::int))
    FROM jsonb_each_text(${JSON.stringify(earned)}::jsonb)
    WHERE value::int > COALESCE((game_tiers->>key)::int, 0)
  ), '{}'::jsonb) WHERE username=${username}`;
  return Response.json({ ok: true });
}
