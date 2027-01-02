import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { ensureSchema, getSql, normalizeUsername } from './_db.js';
import { avatarId } from '../src/engine/avatars.js';
import { digest, reply, sessionCookie, sessionHash, sessionUser, validWrite } from './_auth.js';

function derive(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 },
      (error, key) => error ? reject(error) : resolve(key));
  });
}

async function limited(request: Request, username: string) {
  const sql = getSql();
  // The production proxy supplies the remote IP. Keep only a short-lived digest.
  const ip = request.headers.get('x-real-ip') || request.headers.get('x-forwarded-for')?.split(',')[0];
  const name = 'name/' + username;
  const buckets = ip ? [name, 'ip/' + digest(ip)] : [name];
  const rows = await sql`INSERT INTO mm_auth_limits AS l (bucket, attempts, expires)
    SELECT b, 1, now()+interval '10 minutes' FROM unnest(${buckets}::text[]) b ORDER BY b
    ON CONFLICT(bucket) DO UPDATE SET
      attempts=CASE WHEN l.expires<=now() THEN 1 ELSE l.attempts+1 END,
      expires=CASE WHEN l.expires<=now() THEN excluded.expires ELSE l.expires END
    RETURNING bucket,attempts`;
  return rows.some(r => r.attempts > (r.bucket === name ? 10 : 60));
}

const unavailable = () => reply({ error: 'Account service unavailable. Please try again.' }, 503);

export async function GET(request: Request) {
  try {
    return reply({ username: await sessionUser(request) });
  } catch {
    return unavailable();
  }
}

export async function POST(request: Request) {
  if (!validWrite(request)) return reply({ error: 'Invalid request.' }, 403);
  try {
    const body = await request.json().catch(() => null);
    const { action, password, code } = body ?? {};
    await ensureSchema();
    const sql = getSql();
    const previous = sessionHash(request);
    if (action === 'logout') {
      if (previous) await sql`DELETE FROM mm_logins WHERE token_hash=${previous}`;
      const response = reply({ ok: true });
      response.headers.set('Set-Cookie', sessionCookie(request, ''));
      return response;
    }
    const username = typeof body?.username === 'string' && normalizeUsername(body.username);
    if (!username || username === '__guest__' || !['register', 'login', 'upgrade'].includes(action))
      return reply({ error: 'Choose a username of 2–24 letters, digits, underscores or hyphens.' }, 400);
    if (typeof password !== 'string' || !password || password.length > 256 ||
        (action !== 'login' && [...password].length < 15))
      return reply({ error: 'Use a password of 15–256 characters.' }, 400);
    if (await limited(request, username))
      return reply({ error: 'Too many attempts. Please try again in 10 minutes.' }, 429);

    if (action === 'login') {
      const [account] = await sql`SELECT password_hash FROM mm_profiles WHERE username=${username}`;
      const [, salt, hash] = (account?.password_hash ?? '').split('$');
      const derived = await derive(password, salt || 'unregistered');
      if (!hash || !timingSafeEqual(derived, Buffer.from(hash, 'hex')))
        return reply({ error: 'Incorrect username or password.' }, 401);
    } else {
      const salt = randomBytes(16).toString('hex');
      const hash = 'scrypt-v1$' + salt + '$' + (await derive(password, salt)).toString('hex');
      if (action === 'upgrade') {
        if (typeof code !== 'string' || !code.trim()) return reply({ error: 'Enter your upgrade code.' }, 400);
        const upgraded = await sql`UPDATE mm_profiles SET password_hash=${hash},upgrade_hash=NULL,upgrade_until=NULL
          WHERE username=${username} AND password_hash IS NULL AND upgrade_until>now()
            AND upgrade_hash=${digest(code.trim())} RETURNING username`;
        if (!upgraded.length) return reply({ error: 'Invalid or expired upgrade code.' }, 400);
      } else {
        const created = await sql`INSERT INTO mm_profiles(username,display_name,password_hash,avatar)
          VALUES(${username},${body.username.trim().slice(0, 24)},${hash},${avatarId(body.avatar)})
          ON CONFLICT DO NOTHING RETURNING username`;
        if (!created.length) return reply({ error: 'That username is already taken.' }, 409);
      }
    }

    const token = randomBytes(32).toString('hex');
    await sql`WITH expired AS (DELETE FROM mm_logins WHERE expires<=now() OR token_hash=${previous}),
      cleared AS (DELETE FROM mm_auth_limits WHERE expires<=now() OR bucket=${'name/' + username})
      INSERT INTO mm_logins(token_hash,username,expires) VALUES(${digest(token)},${username},now()+interval '30 days')`;
    const response = reply({ username });
    response.headers.set('Set-Cookie', sessionCookie(request, token));
    return response;
  } catch {
    return unavailable();
  }
}
