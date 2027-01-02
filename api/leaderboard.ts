import { getSql } from './_db.js';
import { peers, reply, sessionUser, unauthorized } from './_auth.js';
import { storedRecords } from './_record.js';
import { recordGameIds } from '../src/engine/migration.js';
import { computeFcrProfile } from '../src/engine/scoring.js';

export async function GET(request: Request) {
  try {
    const user = await sessionUser(request);
    if (!user || new URL(request.url).searchParams.get('username') !== user) return unauthorized();
    const players = await peers(user);
    const sql = getSql();
    // Only the most recent nine plays per game affect its estimate. Rank
    // from validated plays and original server history, never client totals.
    const rows = await sql`SELECT * FROM (
    SELECT r.*,p.display_name,p.avatar,ROW_NUMBER() OVER(PARTITION BY r.username,r.game_id ORDER BY ts DESC,id DESC) AS n,
      COUNT(*) OVER(PARTITION BY r.username) AS plays
    FROM mm_records r JOIN mm_profiles p ON r.username=p.username
    WHERE r.username=ANY(${players}::text[]) AND NOT personal AND r.game_id=ANY(${recordGameIds}::text[])
  ) AS recent WHERE n<=9`;
    const groups = new Map<string, typeof rows>();
    for (const row of rows) {
      const list = groups.get(row.username) ?? [];
      list.push(row);
      groups.set(row.username, list);
    }
    const entries = [...groups]
      .map(([username, list]) => {
        const fcr = computeFcrProfile(storedRecords(list));
        return {
          username,
          displayName: list[0].display_name,
          avatar: list[0].avatar,
          overallFcr: fcr.overallFcr,
          categoryFcr: Object.fromEntries(Object.entries(fcr.categories).map(([id, c]) => [id, c.fcr])),
          totalPlays: Number(list[0].plays),
        };
      })
      .filter((v) => v.overallFcr != null)
      .sort(
        (a, b) =>
          b.overallFcr! - a.overallFcr! ||
          b.totalPlays - a.totalPlays ||
          a.username.localeCompare(b.username),
      );
    return reply({ entries });
  } catch (e) {
    console.error('Leaderboard load failed', e);
    return new Response(null, { status: 503 });
  }
}
