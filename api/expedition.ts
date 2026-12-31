import { ensureSchema, getSql, normalizeUsername } from './_db.js';
import { owns, unauthorized } from './_auth.js';
import { masteryTier } from '../src/engine/tiers.js';
import {
  complete,
  dawn,
  dayMs,
  depart,
  move,
  routeFor,
  unlockedTier,
  type Journal,
} from '../src/play/journal.js';

export async function POST(request: Request) {
  try {
    const { username, guest, action, rev } = await request.json();
    const user = normalizeUsername(String(username ?? ''));
    const owner = user
      ? 'player/' + user
      : !username && typeof guest === 'string' && /^[a-f0-9]{32}$/.test(guest)
        ? 'guest/' + guest
        : null;
    if (!owner || typeof action !== 'string') return new Response(null, { status: 400 });
    if (user && !(await owns(request, user))) return unauthorized();
    await ensureSchema();
    const sql = getSql();
    const [row] = await sql`SELECT state FROM mm_expeditions WHERE owner=${owner}`;
    const old = row?.state as Journal | undefined;
    const now = Date.now();
    const today = Math.floor(now / dayMs);
    const current = old ? dawn(old, today) : null;
    const canStart = !current || (current.claimed && today >= current.start + 7);
    let next = current;
    let awarded = false;
    if (action !== 'read') {
      if (rev !== (current?.rev ?? 0)) return new Response(null, { status: 409 });
      if (action === 'start' && canStart) next = depart(today, rev + 1, unlockedTier(current));
      else if (current && complete(current) && !current.claimed && action === 'claim') {
        const nextTier = masteryTier((current.tier ?? 1) + Number(current.distance === routeFor(current).goal));
        next = { ...current, claimed: true, nextTier, rev: rev + 1 };
        awarded = true;
      } else if (current) next = move(current, action);
      if (current === next) return new Response(null, { status: 409 });
    }
    if (next && old !== next) {
      const saved =
        await sql`INSERT INTO mm_expeditions AS e(owner,state) VALUES (${owner},${JSON.stringify(next)}::jsonb)
        ON CONFLICT(owner) DO UPDATE SET state=excluded.state WHERE (e.state->>'rev')::int=${old?.rev ?? 0} RETURNING owner`;
      if (!saved.length) return new Response(null, { status: 409 });
    }
    return Response.json({
      journal: next,
      tier: unlockedTier(next),
      today,
      resetIn: (today + 1) * dayMs - now,
      awarded,
      canStart: !next || (next.claimed && today >= next.start + 7),
    });
  } catch {
    return new Response(null, { status: 503 });
  }
}
