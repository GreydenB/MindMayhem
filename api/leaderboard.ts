import { ensureSchema, getSql } from './_db.js';

export async function GET() {
  try {
    await ensureSchema();
    const sql = getSql();

    const rows = await sql`
      SELECT username, display_name, overall_cpi, brain_quotient, category_cpis, total_plays, updated_at
      FROM mm_profiles
      ORDER BY overall_cpi DESC NULLS LAST, total_plays DESC, updated_at DESC
      LIMIT 30
    `;

    const entries = rows.map((r) => ({
      username: r.username as string,
      displayName: r.display_name as string,
      overallCpi: r.overall_cpi !== null ? Number(r.overall_cpi) : null,
      brainQuotient: r.brain_quotient !== null ? Number(r.brain_quotient) : null,
      categoryCpis: (r.category_cpis ?? {}) as Record<string, number | null>,
      totalPlays: Number(r.total_plays ?? 0),
      updatedAt: r.updated_at ? new Date(r.updated_at as string).getTime() : Date.now(),
    }));

    return Response.json({ entries });
  } catch (err) {
    console.error('GET /api/leaderboard error:', err);
    return Response.json(
      { error: err instanceof Error ? err.message : 'Database error' },
      { status: 500 }
    );
  }
}
