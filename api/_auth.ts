import { createHash } from 'node:crypto';
import { ensureSchema, getSql } from './_db.js';

export const digest = (value: string) => createHash('sha256').update(value).digest('hex');
export const reply = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } });
export const unauthorized = () => reply({ error: 'Please sign in again.' }, 401);

export function validWrite(request: Request) {
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return false;
  return request.method === 'DELETE' || request.headers.get('content-type')?.split(';')[0].trim() === 'application/json';
}

function localDevelopment(request: Request) {
  const url = new URL(request.url);
  return url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
}
const cookieName = (request: Request) => localDevelopment(request) ? 'mm_session' : '__Host-mm_session';

export function sessionCookie(request: Request, token: string) {
  return cookieName(request) + '=' + token + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' +
    (token ? 30 * 86400 : 0) + (localDevelopment(request) ? '' : '; Secure');
}

export function sessionHash(request: Request) {
  const prefix = cookieName(request) + '=';
  const token = request.headers.get('cookie')?.split(';').map(s => s.trim())
    .find(s => s.startsWith(prefix))?.slice(prefix.length);
  return token && /^[a-f0-9]{64}$/.test(token) ? digest(token) : null;
}

export async function sessionUser(request: Request) {
  const hash = sessionHash(request);
  if (!hash) return null;
  await ensureSchema();
  const sql = getSql();
  const [row] = await sql`SELECT username FROM mm_logins WHERE token_hash=${hash} AND expires>now()`;
  return (row?.username as string | undefined) ?? null;
}

// The supplied name guards against a stale tab saving into a different
// account after a switch. The cookie is the only proof of ownership.
export async function owns(request: Request, username: string) {
  return (request.method === 'GET' || validWrite(request)) && (await sessionUser(request)) === username;
}

export async function peers(user: string) {
  const sql = getSql();
  const rows = await sql`SELECT CASE WHEN sender=${user} THEN recipient ELSE sender END AS username
    FROM mm_friends WHERE accepted AND (sender=${user} OR recipient=${user})`;
  return [user, ...rows.map(r => r.username as string)];
}
