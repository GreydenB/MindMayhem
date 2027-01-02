import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { ensureSchema, getSql, normalizeUsername } from './_db.js';
import { admit, housekeeping, source, tooMany } from './_limits.js';
import { avatarId } from '../src/engine/avatars.js';
import { digest, reply, sessionCookie, sessionHash, sessionUser, validWrite } from './_auth.js';

function derive(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 },
      (error, key) => error ? reject(error) : resolve(key));
  });
}

// Failure accounting never denies a correct credential or a legacy upgrade.
// Only the source admission budget can block a request before verification.
async function failed(address: string, username: string, error: string, status: number) {
  const count = await admit('failure', address + '/' + username, 10) || 10;
  if (count > 2) await new Promise(resolve => setTimeout(resolve, Math.min(1200, 50 * 2 ** (count - 3))));
  return reply({ error }, status);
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
    const address = source(request);
    if (!(await admit('auth', address, 60))) return tooMany();
    if (action === 'register' && !(await admit('signup', address, 24))) return tooMany();
    await housekeeping();

    if (action === 'login') {
      const [account] = await sql`SELECT password_hash FROM mm_profiles WHERE username=${username}`;
      const [, salt, hash] = (account?.password_hash ?? '').split('$');
      const derived = await derive(password, salt || 'unregistered');
      if (!hash || !timingSafeEqual(derived, Buffer.from(hash, 'hex')))
        return await failed(address, username, 'Incorrect username or password.', 401);
    } else {
      const salt = randomBytes(16).toString('hex');
      const hash = 'scrypt-v1$' + salt + '$' + (await derive(password, salt)).toString('hex');
      if (action === 'upgrade') {
        if (typeof code !== 'string' || !code.trim()) return reply({ error: 'Enter your upgrade code.' }, 400);
        const upgraded = await sql`UPDATE mm_profiles SET password_hash=${hash},upgrade_hash=NULL,upgrade_until=NULL
          WHERE username=${username} AND password_hash IS NULL AND upgrade_until>now()
            AND upgrade_hash=${digest(code.trim())} RETURNING username`;
        if (!upgraded.length) return await failed(address, username, 'Invalid or expired upgrade code.', 400);
      } else {
        const created = await sql`INSERT INTO mm_profiles(username,display_name,password_hash,avatar)
          SELECT ${username},${body.username.trim().slice(0, 24)},${hash},${avatarId(body.avatar)}
          WHERE mm_has_capacity('signup',${username},1)
          ON CONFLICT DO NOTHING RETURNING username`;
        if (!created.length) return reply({ error: 'That username is taken or registration is unavailable.' }, 409);
      }
    }

    const token = randomBytes(32).toString('hex');
    await sql`WITH expired AS (DELETE FROM mm_logins WHERE token_hash=${previous} OR token_hash IN (
        SELECT token_hash FROM mm_logins WHERE username=${username} ORDER BY expires DESC OFFSET 9))
      INSERT INTO mm_logins(token_hash,username,expires) VALUES(${digest(token)},${username},now()+interval '30 days')`;
    const response = reply({ username });
    response.headers.set('Set-Cookie', sessionCookie(request, token));
    return response;
  } catch {
    return unavailable();
  }
}
