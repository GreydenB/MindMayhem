import { ensureSchema, getSql, normalizeUsername } from './_db.js';
import { owns, reply, unauthorized, validWrite } from './_auth.js';
import { journalPage } from '../src/play/journal.js';

export async function POST(request: Request) {
  if (!validWrite(request)) return unauthorized();
  try {
    const { username, guest, action, rev } = await request.json();
    const user = typeof username === 'string' && normalizeUsername(username);
    const sql = getSql();
    // The old random guest key can only retrieve an existing journal during
    // migration. Guest play never creates, changes or renews database rows.
    if (!username && action === 'read' && typeof guest === 'string' && /^[a-f0-9]{32}$/.test(guest)) {
      await ensureSchema();
      const [old] = await sql`SELECT state FROM mm_expeditions WHERE owner=${'guest/' + guest}
        AND created_at>now()-interval '30 days'`;
      return reply({ journal: old?.state ?? null });
    }
    if (!user || !(await owns(request, user))) return unauthorized();
    if (typeof action !== 'string') return new Response(null, { status: 400 });
    const owner = 'player/' + user;
    const [row] = await sql`SELECT state FROM mm_expeditions WHERE owner=${owner}`;
    const old = row?.state ?? null;
    const page = journalPage(old, action, rev, Date.now());
    if (!page) return new Response(null, { status: 409 });
    if (page.journal && old !== page.journal) {
      const saved = await sql`INSERT INTO mm_expeditions AS e(owner,state)
        VALUES (${owner},${JSON.stringify(page.journal)}::jsonb)
        ON CONFLICT(owner) DO UPDATE SET state=excluded.state
        WHERE (e.state->>'rev')::int=${old?.rev ?? 0} RETURNING owner`;
      if (!saved.length) return new Response(null, { status: 409 });
    }
    return reply(page);
  } catch {
    return new Response(null, { status: 503 });
  }
}
