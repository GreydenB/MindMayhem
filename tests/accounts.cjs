const assert = require('node:assert/strict');
const auth = require('../api/auth.ts');
const profile = require('../api/profile.ts');
const friends = require('../api/friends.ts');
const daily = require('../api/daily.ts');
const leaderboard = require('../api/leaderboard.ts');
const expedition = require('../api/expedition.ts');
const { editionKey } = require('../src/play/daily.ts');
const { createElement } = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { GlobalResult } = require('../src/components/GlobalResult.tsx');
const { avatars, avatarId } = require('../src/engine/avatars.ts');
const cookies = new Map();
const headers = user => ({ 'Content-Type': 'application/json', cookie: cookies.get(user) ?? '' });
const get = (username, as = username) =>
  new Request('http://localhost/?username=' + username, { headers: headers(as) });
const post = (handler, username, data, as = username) =>
  handler.POST(new Request('http://localhost/', {
    method: 'POST', headers: headers(as), body: JSON.stringify({ username, ...data }),
  }));
const password = 'a long test passphrase';
const account = (username, action, more) => post(auth, username, { password, action, ...more });
async function register(...users) {
  for (const user of users) {
    const result = await account(user, 'register');
    assert.equal(result.status, 200, 'register ' + user);
    const cookie = result.headers.get('set-cookie');
    assert.match(cookie, /HttpOnly; SameSite=Lax/);
    cookies.set(user, cookie.split(';')[0]);
  }
}

async function testAccounts(sql) {
  const icons = Object.keys(avatars);
  assert.equal(icons.length, 40);
  const art = icons.map(id => require('node:fs').readFileSync(
    require('node:path').join(__dirname, '../public/avatars', id + '.svg'), 'utf8'));
  assert.equal(new Set(art).size, icons.length);
  for (const svg of art) assert.match(svg, /viewBox="0 0 40 40"/);
  assert.equal(avatarId(undefined), 'fox');
  assert.equal(avatarId('constructor'), 'fox');
  assert.equal(avatarId('arctic-fox'), 'arctic-fox');
  await register('river', 'sky', 'sun', 'cloud');
  const icon = async user => (await (await profile.GET(get(user))).json()).avatar;
  assert.equal(await icon('river'), 'fox');
  const saveIcon = (avatar, as) => post(profile, 'sky', { action: 'avatar', avatar }, as);
  assert.equal((await saveIcon('jester', 'river')).status, 401);
  assert.equal((await saveIcon('jester')).status, 200);
  for (const invalid of ['__proto__', '../icon', null, ['owl']]) {
    assert.equal((await saveIcon(invalid)).status, 400);
  }
  assert.equal(await icon('sky'), 'jester');
  const created = await account('birch', 'register', { avatar: 'camera' });
  cookies.set('birch', created.headers.get('set-cookie').split(';')[0]);
  assert.equal(await icon('birch'), 'camera');
  const [row] = await sql`SELECT password_hash FROM mm_profiles WHERE username='river'`;
  assert(!row.password_hash.includes(password));
  assert.equal((await account('River', 'register')).status, 409);
  assert.equal((await account('river', 'login', {password:'wrong'})).status, 401);
  assert.equal((await account('short', 'register', {password:'short'})).status, 400);
  const { sessionCookie } = require('../api/_auth.ts');
  assert.match(sessionCookie(new Request('https://example.com/'), 'test'),
    /^__Host-mm_session=test; Path=\/; HttpOnly; SameSite=Lax; Max-Age=2592000; Secure$/);
  const { digest } = require('../api/_auth.ts');
  const { source, housekeeping } = require('../api/_limits.ts');
  const address = source(new Request('http://localhost/', { headers: { 'x-forwarded-for': '192.0.2.1' } }));
  assert.equal(address, 'unknown');
  const bucket = 'auth/' + digest(address).slice(0,4);
  await sql`UPDATE mm_auth_limits SET attempts=60 WHERE bucket=${bucket}`;
  const limits = () => sql`SELECT bucket,attempts,expires FROM mm_auth_limits ORDER BY bucket`;
  const before = await limits();
  assert.equal((await account('limited', 'login')).status, 429);
  assert.deepEqual(await limits(), before, 'rejected sources create no failure state');
  await sql`UPDATE mm_auth_limits SET attempts=1 WHERE bucket=${bucket}`;
  await sql`INSERT INTO mm_auth_limits(bucket,attempts,expires) VALUES
      ('name/river',10,now()+interval '1 minute'),('name/reserved',10,now()+interval '1 minute')`;
  await sql`UPDATE mm_auth_limits SET attempts=10 WHERE bucket=${'failure/' + digest(address + '/river').slice(0,4)}`;
  assert.equal((await auth.GET(get('river'))).status, 200);
  assert.equal((await (await auth.GET(get('river'))).json()).username, 'river');
  assert.equal((await account('river', 'logout')).status, 200);
  assert.equal((await profile.GET(get('river'))).status, 401);
  const login = await account('River', 'login');
  assert.equal(login.status, 200);
  cookies.set('river', login.headers.get('set-cookie').split(';')[0]);
  assert.equal((await profile.GET(get('river'))).status, 200);
  for (const handler of [profile, friends, daily, leaderboard]) {
    assert.equal((await handler.GET(get('sky', 'river'))).status, 401);
    assert.equal((await handler.GET(get('sky', null))).status, 401);
  }
  for (const [handler, action] of [[profile,'begin'],[daily,'start'],[expedition,'read'],[friends,'request']]) {
    assert.equal((await post(handler, 'sky', {action}, 'river')).status, 401);
  }
  assert.equal((await profile.DELETE(new Request(get('sky', 'river'), {method:'DELETE'}))).status, 401);
  assert.equal((await auth.POST(new Request('http://localhost/', {
    method:'POST', headers:{...headers('river'),origin:'https://example.com'}, body:'{"action":"logout"}'
  }))).status, 403);

  await sql`INSERT INTO mm_profiles(username,display_name,upgrade_hash,upgrade_until)
    VALUES ('reserved','Reserved',${require('../api/_auth.ts').digest('owner-code')},now()+interval '1 hour')`;
  assert.equal((await account('reserved','register')).status,409);
  assert.equal((await account('reserved','upgrade',{code:'bad'})).status,400);
  assert.equal((await account('reserved','upgrade',{code:'owner-code'})).status,200);
  assert.equal((await account('reserved','upgrade',{code:'owner-code'})).status,400);

  const change = (user, action, target) => post(friends,user,{action,target});
  const list = async user => (await friends.GET(get(user))).json();
  const board = async user => (await (await leaderboard.GET(get(user))).json()).entries.map(r => r.username).sort();
  const today = async user => (await daily.GET(get(user))).json();
  assert.equal((await change('river','request','River')).status,400);
  assert.equal((await change('river','request','@Sky')).status,200);
  assert.equal((await change('sky','request','river')).status,409);
  assert.equal((await change('river','accept','sky')).status,409);
  assert.deepEqual((await list('sky')).incoming,['river']);
  assert.deepEqual((await list('river')).outgoing,['sky']);
  assert.equal((await change('sky','decline','river')).status,200);
  assert.equal((await change('sky','request','river')).status,200);
  assert.equal((await change('sky','cancel','river')).status,200);
  assert.equal((await change('river','request','sky')).status,200);
  assert.equal((await change('sky','accept','river')).status,200);
  assert.equal((await change('sun','request','river')).status,200);
  assert.deepEqual((await list('river')).friends,['sky']);
  assert.deepEqual((await list('river')).avatars, {sky:'jester',sun:'fox'});
  assert.deepEqual((await list('sky')).friends,['river']);

  const day = await today('river');
  const key = editionKey(day.date);
  // Isolate a day from the replay and rollover tests.
  for (const [name,points] of [['sky',60],['sun',90],['cloud',60],['river',60]]) {
    await sql`INSERT INTO mm_records(id,username,game_id,category,ts,raw_score,accuracy,level_reached,summary,ranked)
      VALUES (${name},${name},'janus','flexibility',${Date.now()},500,.7,1,'played',true)`;
    for (const [index,slot] of day.slots.entries()) {
      if (index === 4 && name === 'river') {
        const partial = await today('river');
        assert.equal(partial.comparison,undefined);
        assert.deepEqual(partial.leaders,[{username:'sky',total:300,avatar:'jester'}]);
      }
      await sql`INSERT INTO mm_attempts(day,username,game,version,started,result,elapsed_ms)
        VALUES(${key},${name},${slot.id},${slot.version},${Date.now()},${JSON.stringify({raw:100,points})}::jsonb,5000)`;
    }
  }
  assert.deepEqual(await board('river'),['river','sky']);
  const rankings = await (await leaderboard.GET(get('river'))).json();
  assert.equal(rankings.entries.find(r => r.username === 'sky').avatar, 'jester');
  assert.deepEqual(await board('sun'),['sun']);
  assert.deepEqual((await today('')).leaders,[]);
  const complete = await today('river');
  assert.deepEqual(complete.leaders.map(row => row.username),['river','sky']);
  assert.equal(complete.comparison,undefined);
  await sql`INSERT INTO mm_profiles(username,display_name)
    SELECT 'cohort'||n,'other' FROM generate_series(1,21) n`;
  for (const slot of day.slots) {
    await sql`INSERT INTO mm_attempts(day,username,game,version,started,result,elapsed_ms)
      SELECT ${key},'cohort'||n,${slot.id},${slot.version},${Date.now()},'{"raw":100,"points":53}'::jsonb,5000
      FROM generate_series(1,21) n`;
  }
  const snapshot = (await today('river')).comparison;
  assert.deepEqual(Object.keys(snapshot).sort(), ['deviation','mean']);
  assert.equal(snapshot.mean, 280);
  assert.equal(snapshot.deviation % 10, 0);
  const chart = stats => renderToStaticMarkup(createElement(GlobalResult, { stats, total: 300 }));
  const rendered = chart(snapshot);
  assert.match(rendered, /Approximate average/);
  assert.match(rendered, /<svg/);
  assert.doesNotMatch(rendered, /NaN|Infinity|cloud|sun/);
  await sql`UPDATE mm_attempts SET result='{"points":60,"raw":100}'::jsonb WHERE day=${key} AND username='sun'`;
  assert.deepEqual((await today('river')).comparison, snapshot);
  assert.deepEqual((await today('sun')).comparison, snapshot);
  assert.doesNotMatch(chart({mean: 300, deviation: 0}), /<svg/);
  assert.equal((await change('river','remove','sky')).status,200);
  assert.deepEqual((await list('sky')).friends,[]);
  assert.deepEqual(await board('sky'),['sky']);
  assert.deepEqual((await today('river')).leaders,[{username:'river',total:300,avatar:'fox'}]);
  await sql`UPDATE mm_logins SET expires=now() WHERE username='sky'`;
  assert.equal((await friends.GET(get('sky'))).status,401);
  const guest = 'a'.repeat(32);
  assert.equal((await post(expedition, '', { action: 'start', guest })).status, 401);
  assert.equal((await sql`SELECT owner FROM mm_expeditions WHERE owner LIKE 'guest/%'`).length, 0);
  await sql`INSERT INTO mm_expeditions(owner,state,created_at) VALUES
    (${'guest/' + guest},'{}',now()-interval '31 days')`;
  await sql`INSERT INTO mm_auth_limits VALUES('expired',1,now()-interval '1 hour')`;
  await sql`INSERT INTO mm_sessions VALUES('expired','river','janus',1,0)`;
  await sql`UPDATE mm_maintenance SET next_run=now()`;
  await housekeeping();
  assert.equal((await sql`SELECT * FROM mm_auth_limits WHERE bucket='expired'`).length, 0);
  assert.equal((await sql`SELECT * FROM mm_logins WHERE username='sky'`).length, 0);
  assert.equal((await sql`SELECT * FROM mm_expeditions WHERE owner LIKE 'guest/%'`).length, 0);
  assert.equal((await sql`SELECT * FROM mm_sessions WHERE seed='expired'`).length, 0);
  assert.equal((await require('../api/maintenance.ts').GET(get('river'))).status, 401);
  await sql`INSERT INTO mm_sessions(seed,username,game_id,tier,started)
    SELECT 'quota'||n,'river','janus',1,${Date.now()} FROM generate_series(1,31) n`;
  const begin = () => post(profile,'river',{action:'begin',gameId:'janus'});
  const starts = await Promise.all([begin(),begin()]);
  assert.deepEqual(starts.map(r=>r.status).sort(), [200,429]);
  const { seed } = await starts.find(r=>r.ok).json();
  const abandon = { action: 'abandon', seed };
  assert((await post(profile,'sun',abandon)).ok);
  assert.equal((await begin()).status,429, 'another account cannot release this session');
  assert((await post(profile,'river',abandon)).ok);
  assert((await begin()).ok);
  await sql`INSERT INTO mm_records(id,username,game_id,category,ts,raw_score,accuracy,level_reached,summary,personal)
    SELECT 'local/river/'||n,'river','janus','flexibility',${Date.now()},100,.7,1,'personal',true
    FROM generate_series(1,1999) n`;
  const add = id => post(profile,'river',{action:'import',records:[{id,gameId:'janus',timestamp:Date.now()}]});
  assert.deepEqual((await Promise.all([add('a'),add('b')])).map(r=>r.status).sort(), [200,429]);
  assert.equal((await add('1')).status, 200, 'duplicate imports do not consume storage');
  console.log('Login limits, upgrades, private standings, fixed snapshots, cleanup and concurrent quotas OK');
}
module.exports = { register, get, headers, testAccounts };
