import { getSql, normalizeUsername } from './_db.js';
import { isAvatar } from '../src/engine/avatars.js';
import { owns, unauthorized } from './_auth.js';
import { admit, housekeeping, tooMany } from './_limits.js';
import { begin, importLocal, observe, settle, storedRecords } from './_record.js';
import { migrateTiers } from '../src/engine/migration.js';
import { computeFcrProfile, utcDay } from '../src/engine/scoring.js';
import { curate, preferences, trainingIds } from '../src/engine/training.js';
import { GAME_MAP } from '../src/engine/categories.js';
import { masteryTier } from '../src/engine/tiers.js';

export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams;
    const raw = params.get('username') ?? '';
    const username = normalizeUsername(raw);
    if (!username) return new Response(null, { status: 400 });
    if (!(await owns(request, username))) return unauthorized();
    const sql = getSql();
    const [profile] =
      await sql`SELECT display_name,avatar,ranked_tiers,game_tiers,sound_enabled,training_preferences,untimed,tutorials FROM mm_profiles WHERE username=${username}`;
    if (!profile) return new Response(null, { status: 404 });
    const [campaign] =
      await sql`SELECT state->>'tier' AS tier,state->>'nextTier' AS next FROM mm_expeditions WHERE owner=${'player/' + username}`;
    const records = storedRecords(
      await sql`SELECT * FROM mm_records WHERE username=${username} ORDER BY ts,id`,
    );
    // Daily attempts and unfinished games have no training record.
    const started = await sql`SELECT game FROM mm_attempts WHERE username=${username}
      UNION SELECT game_id FROM mm_sessions WHERE username=${username}`;
    const tutorials = new Set(Object.keys(profile.tutorials));
    for (const { game } of started) tutorials.add(game);
    if (campaign) tutorials.add('expedition');
    const summary = computeFcrProfile(records);
    const focus = preferences(profile.training_preferences),
      day = utcDay();
    const [latest] =
      await sql`SELECT day,games FROM mm_training WHERE username=${username} AND day<=${day} ORDER BY day DESC LIMIT 1`;
    let ids = latest?.games;
    if (latest?.day !== day) {
      const choices = curate(summary, focus, latest?.games);
      // If two devices race to open the dashboard, both get the winner's lineup.
      const [saved] =
        await sql`INSERT INTO mm_training(username,day,games) VALUES(${username},${day},${JSON.stringify(choices)}::jsonb)
        ON CONFLICT(username,day) DO UPDATE SET games=mm_training.games RETURNING games`;
      ids = saved.games;
    }
    return Response.json(
      {
        username,
        displayName: profile.display_name,
        avatar: profile.avatar,
        tutorials: [...tutorials].filter((id) => Object.hasOwn(GAME_MAP, id)),
        gameTiers: {
          ...migrateTiers(profile.ranked_tiers),
          expedition: masteryTier(Number(campaign?.next ?? campaign?.tier ?? 1)),
        },
        practiceTiers: migrateTiers(profile.game_tiers),
        soundEnabled: profile.sound_enabled,
        preferences: focus,
        untimed: profile.untimed,
        training: ids ? { day, ids: trainingIds(ids) } : undefined,
        records,
        overallFcr: summary.overallFcr,
        totalPlays: summary.totalPlays,
        categoryFcr: Object.fromEntries(Object.entries(summary.categories).map(([c, v]) => [c, v.fcr])),
      },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (e) {
    console.error('Profile load failed', e);
    return new Response(null, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const username = normalizeUsername(String(body?.username ?? ''));
    if (!username) return new Response(null, { status: 400 });
    if (!(await owns(request, username))) return unauthorized();
    const sql = getSql();
    if (body.action === 'begin' || body.action === 'import') {
      const importing = body.action === 'import';
      if (!(await admit(importing ? 'import' : 'start', username, importing ? 40 : 90))) return tooMany();
      await housekeeping();
    }
    if (body.action === 'begin') return await begin(username, body.gameId, body.reduced);
    if (body.action === 'abandon' && typeof body.seed === 'string' && body.seed.length === 36) {
      await sql`DELETE FROM mm_sessions WHERE username=${username} AND seed=${body.seed}`;
      return Response.json({ ok: true });
    }
    if (body.action === 'import') return await importLocal(username, body.records);
    if (body.action === 'observe') return await observe(username, body);
    if (body.record) return await settle(username, body.record);
    if (body.action === 'tutorials') {
      const ids = body.games;
      if (!Array.isArray(ids) || ids.some((id) => typeof id !== 'string' || !Object.hasOwn(GAME_MAP, id)))
        return new Response(null, { status: 400 });
      const seen = Object.fromEntries(ids.map((id) => [id, true]));
      await sql`UPDATE mm_profiles SET tutorials=tutorials || ${JSON.stringify(seen)}::jsonb WHERE username=${username}`;
    } else if (body.action === 'preferences') {
      const focus = preferences(body.preferences);
      if (!Array.isArray(body.preferences) || focus.length !== body.preferences.length)
        return new Response(null, { status: 400 });
      if (body.untimed !== undefined && typeof body.untimed !== 'boolean')
        return new Response(null, { status: 400 });
      await sql`UPDATE mm_profiles SET training_preferences=${JSON.stringify(focus)}::jsonb,
        untimed=COALESCE(${body.untimed ?? null}::boolean,untimed) WHERE username=${username}`;
    } else if (body.action === 'avatar' && isAvatar(body.avatar)) {
      await sql`UPDATE mm_profiles SET avatar=${body.avatar} WHERE username=${username}`;
    } else if (body.action === 'sound' && typeof body.soundEnabled === 'boolean') {
      await sql`UPDATE mm_profiles SET sound_enabled=${body.soundEnabled} WHERE username=${username}`;
    } else return new Response(null, { status: 400 });
    return Response.json({ ok: true });
  } catch (e) {
    console.error('Profile save failed', e);
    return new Response(null, { status: 503 });
  }
}

export async function DELETE(request: Request) {
  const username = normalizeUsername(new URL(request.url).searchParams.get('username') ?? '');
  if (!username) return new Response(null, { status: 400 });
  if (!(await owns(request, username))) return unauthorized();
  const sql = getSql();
  await sql`WITH cleared AS (DELETE FROM mm_records WHERE username=${username}),
   pending AS (DELETE FROM mm_sessions WHERE username=${username})
   UPDATE mm_profiles SET ranked_tiers='{}'::jsonb,game_tiers='{}'::jsonb,tutorials='{}'::jsonb,total_plays=0,updated_at=NOW() WHERE username=${username}`;
  return Response.json({ ok: true });
}
