import { ensureSchema } from './_db.js';
import { housekeeping } from './_limits.js';

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== 'Bearer ' + secret)
    return new Response(null, { status: 401 });
  await ensureSchema();
  await housekeeping();
  return new Response(null, { status: 204 });
}
