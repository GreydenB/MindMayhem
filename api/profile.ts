import { ensureSchema, getSql, normalizeUsername } from './_db.js';

interface IncomingRecord {
  id: string;
  gameId: string;
  category: string;
  timestamp: number;
  rawScore: number;
  cpi: number;
  accuracy: number;
  levelReached: number;
  tierPlayed: number;
  avgResponseMs?: number;
  summary: string;
}

interface ProfilePayload {
  username: string;
  displayName?: string;
  record?: IncomingRecord;
  records?: IncomingRecord[];
  gameTiers?: Record<string, number>;
  overallCpi?: number | null;
  brainQuotient?: number | null;
  categoryCpis?: Record<string, number | null>;
  totalPlays?: number;
  soundEnabled?: boolean;
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const rawUser = url.searchParams.get('username') ?? '';
    const username = normalizeUsername(rawUser);
    if (!username) {
      return Response.json(
        { error: 'Username must be 2-24 characters (letters, numbers, _ or -).' },
        { status: 400 }
      );
    }

    await ensureSchema();
    const sql = getSql();

    const existing = await sql`
      SELECT username, display_name, game_tiers, overall_cpi, brain_quotient, category_cpis, total_plays, sound_enabled
      FROM mm_profiles
      WHERE username = ${username}
      LIMIT 1
    `;

    let isNew = false;
    let profileRow = existing[0];

    if (!profileRow) {
      isNew = true;
      const displayName = rawUser.trim().slice(0, 24) || username;
      const inserted = await sql`
        INSERT INTO mm_profiles (username, display_name)
        VALUES (${username}, ${displayName})
        ON CONFLICT (username) DO UPDATE SET updated_at = NOW()
        RETURNING username, display_name, game_tiers, overall_cpi, brain_quotient, category_cpis, total_plays, sound_enabled
      `;
      profileRow = inserted[0];
    }

    const recordRows = await sql`
      SELECT id, game_id, category, ts, raw_score, cpi, accuracy, level_reached, tier_played, avg_response_ms, summary
      FROM mm_records
      WHERE username = ${username}
      ORDER BY ts ASC
      LIMIT 400
    `;

    const records = recordRows.map((r) => ({
      id: r.id as string,
      gameId: r.game_id as string,
      category: r.category as string,
      timestamp: Number(r.ts),
      rawScore: Number(r.raw_score),
      cpi: Number(r.cpi),
      accuracy: Number(r.accuracy),
      levelReached: Number(r.level_reached),
      tierPlayed: Number(r.tier_played ?? 1),
      avgResponseMs: r.avg_response_ms !== null ? Number(r.avg_response_ms) : undefined,
      summary: r.summary as string,
    }));

    return Response.json({
      isNew,
      username: profileRow.username,
      displayName: profileRow.display_name,
      gameTiers: profileRow.game_tiers ?? {},
      overallCpi: profileRow.overall_cpi,
      brainQuotient: profileRow.brain_quotient,
      categoryCpis: profileRow.category_cpis ?? {},
      totalPlays: profileRow.total_plays ?? records.length,
      soundEnabled: profileRow.sound_enabled ?? true,
      records,
    });
  } catch (err) {
    console.error('GET /api/profile error:', err);
    return Response.json(
      { error: err instanceof Error ? err.message : 'Database error' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ProfilePayload;
    const username = normalizeUsername(body.username ?? '');
    if (!username) {
      return Response.json(
        { error: 'Username must be 2-24 characters (letters, numbers, _ or -).' },
        { status: 400 }
      );
    }

    await ensureSchema();
    const sql = getSql();

    const displayName = (body.displayName ?? body.username ?? username).trim().slice(0, 24) || username;
    const gameTiers = body.gameTiers ?? {};
    const categoryCpis = body.categoryCpis ?? {};
    const overallCpi = body.overallCpi ?? null;
    const brainQuotient = body.brainQuotient ?? null;
    const totalPlays = body.totalPlays ?? 0;
    const soundEnabled = body.soundEnabled ?? true;

    await sql`
      INSERT INTO mm_profiles (
        username, display_name, game_tiers, overall_cpi, brain_quotient, category_cpis, total_plays, sound_enabled, updated_at
      )
      VALUES (
        ${username},
        ${displayName},
        ${JSON.stringify(gameTiers)}::jsonb,
        ${overallCpi},
        ${brainQuotient},
        ${JSON.stringify(categoryCpis)}::jsonb,
        ${totalPlays},
        ${soundEnabled},
        NOW()
      )
      ON CONFLICT (username) DO UPDATE SET
        display_name = EXCLUDED.display_name,
        game_tiers = EXCLUDED.game_tiers,
        overall_cpi = EXCLUDED.overall_cpi,
        brain_quotient = EXCLUDED.brain_quotient,
        category_cpis = EXCLUDED.category_cpis,
        total_plays = GREATEST(mm_profiles.total_plays, EXCLUDED.total_plays),
        sound_enabled = EXCLUDED.sound_enabled,
        updated_at = NOW()
    `;

    const toInsert: IncomingRecord[] = [];
    if (body.record) toInsert.push(body.record);
    if (Array.isArray(body.records)) toInsert.push(...body.records.slice(-100));

    for (const r of toInsert) {
      await sql`
        INSERT INTO mm_records (
          id, username, game_id, category, ts, raw_score, cpi, accuracy, level_reached, tier_played, avg_response_ms, summary
        )
        VALUES (
          ${r.id},
          ${username},
          ${r.gameId},
          ${r.category},
          ${Math.round(r.timestamp)},
          ${r.rawScore},
          ${Math.round(r.cpi)},
          ${r.accuracy},
          ${Math.round(r.levelReached)},
          ${Math.round(r.tierPlayed ?? 1)},
          ${r.avgResponseMs ?? null},
          ${r.summary ?? ''}
        )
        ON CONFLICT (id) DO NOTHING
      `;
    }

    return Response.json({ ok: true, username });
  } catch (err) {
    console.error('POST /api/profile error:', err);
    return Response.json(
      { error: err instanceof Error ? err.message : 'Database error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const url = new URL(request.url);
    const username = normalizeUsername(url.searchParams.get('username') ?? '');
    if (!username) {
      return Response.json({ error: 'Invalid username.' }, { status: 400 });
    }
    await ensureSchema();
    const sql = getSql();
    await sql`DELETE FROM mm_records WHERE username = ${username}`;
    await sql`
      UPDATE mm_profiles
      SET game_tiers = '{}'::jsonb,
          overall_cpi = NULL,
          brain_quotient = NULL,
          category_cpis = '{}'::jsonb,
          total_plays = 0,
          updated_at = NOW()
      WHERE username = ${username}
    `;
    return Response.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/profile error:', err);
    return Response.json(
      { error: err instanceof Error ? err.message : 'Database error' },
      { status: 500 }
    );
  }
}
