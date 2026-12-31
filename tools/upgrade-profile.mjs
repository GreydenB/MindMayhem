// Run only after independently verifying the owner of a pre-password profile.
// node --env-file=.env.local tools/upgrade-profile.mjs username
import { neon } from '@neondatabase/serverless';
import { createHash, randomBytes } from 'node:crypto';

const username = process.argv[2]?.trim().toLowerCase().replace(/\s+/g, '_');
if (!username || !/^[a-z0-9_-]{2,24}$/.test(username)) throw Error('Specify a valid username.');
const sql = neon(process.env.DATABASE_URL ?? process.env.POSTGRES_URL);
const code = randomBytes(24).toString('base64url');
const hash = createHash('sha256').update(code).digest('hex');
const rows = await sql`UPDATE mm_profiles SET upgrade_hash=${hash}, upgrade_until=now()+interval '24 hours'
  WHERE username=${username} AND password_hash IS NULL RETURNING username`;
if (!rows.length) throw Error('No matching passwordless profile.');
console.log('One-time upgrade code for @' + username + ' (valid for 24 hours)', code);
