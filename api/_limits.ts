import { isIP } from 'node:net';
import { digest, reply } from './_auth.js';
import { getSql } from './_db.js';

type Traffic = 'auth' | 'signup' | 'failure' | 'start' | 'import';

// Only trust the header set by Vercel on its own deployment. The local
// adapter does not forward client address headers. Invalid sources share
// a bucket rather than gaining a fresh budget with every arbitrary string.
export function source(request: Request) {
  const ip = process.env.VERCEL === '1' ? request.headers.get('x-vercel-forwarded-for')?.trim() : '';
  if (!ip || ip.includes('%') || !isIP(ip)) return 'unknown';
  if (isIP(ip) === 4) return ip;
  // Group rotating IPv6 addresses on the same /64.
  const canonical = new URL('http://[' + ip + ']').hostname.slice(1, -1);
  const [left, right] = canonical.split('::');
  const head = left ? left.split(':') : [];
  const tail = right ? right.split(':') : [];
  return [...head, ...Array(8 - head.length - tail.length).fill('0'), ...tail].slice(0, 4).join(':');
}

// Finite bucket space even with many source addresses or account names.
// An exhausted bucket does not take an UPDATE or extend its expiry.
export async function admit(kind: Traffic, key: string, limit: number) {
  const bucket = kind + '/' + digest(key).slice(0, 4);
  const sql = getSql();
  const [row] = await sql`INSERT INTO mm_auth_limits AS l(bucket,attempts,expires)
    SELECT ${bucket},1,now()+interval '10 minutes'
    WHERE NOT EXISTS (SELECT 1 FROM mm_auth_limits
        WHERE bucket=${bucket} AND expires>now() AND attempts>=${limit})
    ON CONFLICT(bucket) DO UPDATE SET
      attempts=CASE WHEN l.expires<=now() THEN 1 ELSE l.attempts+1 END,
      expires=CASE WHEN l.expires<=now() THEN now()+interval '10 minutes' ELSE l.expires END
    WHERE l.expires<=now() OR l.attempts<${limit}
    RETURNING attempts`;
  return Number(row?.attempts ?? 0);
}

export const tooMany = () => reply({ error: 'Request limit reached. Please try again later.' }, 429);

// At most one worker sweeps per hour, including on installations without cron.
export async function housekeeping() {
  const sql = getSql();
  await sql`WITH due AS (
    UPDATE mm_maintenance SET next_run=now()+interval '1 hour'
    WHERE singleton AND next_run<=now() RETURNING singleton
  ), expired_limits AS (
    DELETE FROM mm_auth_limits WHERE expires<=now() AND EXISTS (SELECT FROM due)
  ), expired_logins AS (
    DELETE FROM mm_logins WHERE expires<=now() AND EXISTS (SELECT FROM due)
  ), expired_sessions AS (
    DELETE FROM mm_sessions WHERE started<${Date.now() - 7 * 86400000} AND EXISTS (SELECT FROM due)
  )
  DELETE FROM mm_expeditions WHERE owner LIKE 'guest/%' AND created_at<now()-interval '30 days'
    AND EXISTS (SELECT FROM due)`;
}
