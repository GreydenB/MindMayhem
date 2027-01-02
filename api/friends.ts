import { getSql, normalizeUsername } from './_db.js';
import { reply, sessionUser, unauthorized, validWrite } from './_auth.js';

async function list(user: string) {
  const sql = getSql();
  const rows = await sql`SELECT p.username AS other, p.avatar, f.accepted, f.sender=${user} AS outgoing
    FROM mm_friends f JOIN mm_profiles p ON p.username=CASE WHEN f.sender=${user} THEN f.recipient ELSE f.sender END
    WHERE f.sender=${user} OR f.recipient=${user} ORDER BY other`;
  const result = { friends: [] as string[], incoming: [] as string[], outgoing: [] as string[] };
  for (const row of rows) {
    result[row.accepted ? 'friends' : row.outgoing ? 'outgoing' : 'incoming'].push(row.other);
  }
  return reply({ ...result, avatars: Object.fromEntries(rows.map(row => [row.other, row.avatar])) });
}

const unavailable = () => reply({ error: 'Could not sync friends. Please try again.' }, 503);

export async function GET(request: Request) {
  try {
    const user = await sessionUser(request);
    if (!user || new URL(request.url).searchParams.get('username') !== user) return unauthorized();
    return await list(user);
  } catch {
    return unavailable();
  }
}

export async function POST(request: Request) {
  if (!validWrite(request)) return unauthorized();
  try {
    const user = await sessionUser(request);
    const body = await request.json().catch(() => null);
    if (!user || body?.username !== user) return unauthorized();
    const { action, target } = body;
    const other = typeof target === 'string' && normalizeUsername(target.trim().replace(/^@/, ''));
    if (!other || other === user) return reply({ error: 'Enter another player’s username.' }, 400);
    const sql = getSql();
    let changed;
    if (action === 'request') {
      changed = await sql`INSERT INTO mm_friends(sender,recipient)
        SELECT ${user},username FROM mm_profiles WHERE username=${other} AND password_hash IS NOT NULL
        ON CONFLICT DO NOTHING RETURNING sender`;
      if (!changed.length)
        return reply({ error: 'Check the username, your friends and pending requests.' }, 409);
    } else if (action === 'accept') {
      changed = await sql`UPDATE mm_friends SET accepted=true WHERE sender=${other}
        AND recipient=${user} AND NOT accepted RETURNING sender`;
    } else if (action === 'decline' || action === 'cancel') {
      changed = await sql`DELETE FROM mm_friends WHERE NOT accepted
        AND sender=${action === 'cancel' ? user : other} AND recipient=${action === 'cancel' ? other : user}
        RETURNING sender`;
    } else if (action === 'remove') {
      changed = await sql`DELETE FROM mm_friends WHERE accepted AND
        ((sender=${user} AND recipient=${other}) OR (sender=${other} AND recipient=${user})) RETURNING sender`;
    } else return reply({ error: 'Unknown action.' }, 400);
    if (!changed.length) return reply({ error: 'This list has changed. Refresh to try again.' }, 409);
    return await list(user);
  } catch {
    return unavailable();
  }
}
