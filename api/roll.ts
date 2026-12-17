import { ensureSchema, getSql, normalizeUsername } from './_db.js';
import { localDay, review, respond, type Album } from '../src/play/roll.js';
export async function POST(request: Request) {
  try {
    const { username, zone, tier, action, rev, ms } = await request.json();
    const user = normalizeUsername(String(username ?? ''));
    if (!user || typeof zone !== 'string' || !Number.isInteger(tier) || tier < 1)
      return new Response(null, { status: 400 });
    await ensureSchema();
    const sql = getSql();

    const [{ state } = {}] = await sql`SELECT state FROM mm_albums WHERE username=${user}`;
    const today = review(localDay(new Date(), zone), user, tier, state as Album);
    const next = today.rev === rev && Number.isInteger(action) ? respond(today, action, ms) : today;
    if (state?.rev !== next.rev) {
      const rows =
        await sql`INSERT INTO mm_albums AS a (username,state) VALUES (${user},${JSON.stringify(next)}::jsonb)
 ON CONFLICT(username) DO UPDATE SET state=excluded.state WHERE (a.state->>'rev')::int=${state?.rev ?? 0} RETURNING username`;
      if (!rows.length) return new Response(null, { status: 409 });
    }
    return Response.json({ album: next, changed: today !== next });
  } catch {
    return new Response(null, { status: 503 });
  }
}
