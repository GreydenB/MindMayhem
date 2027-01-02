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
  await sql`INSERT INTO mm_auth_limits(bucket,attempts,expires) VALUES('name/limited',10,now()+interval '1 minute')`;
  assert.equal((await account('limited', 'login')).status, 429);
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
    await sql`INSERT INTO mm_records(id,username,game_id,category,ts,raw_score,accuracy,level_reached,summary)
      VALUES (${name},${name},'janus','flexibility',${Date.now()},500,.7,1,'played')`;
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
  assert.equal(complete.comparison.rank,2);
  assert.equal(complete.comparison.tied,3);
  assert.equal(complete.comparison.count,4);
  assert.equal(complete.comparison.mean,337.5);
  assert(complete.comparison.deviation > 0);
  const chart = stats => renderToStaticMarkup(createElement(GlobalResult, { stats, total: 300 }));
  const rendered = chart(complete.comparison);
  assert.match(rendered, /Tied #2 of 4/);
  assert.match(rendered, /<svg/);
  assert.doesNotMatch(rendered, /NaN|Infinity|cloud|sun/);
  await sql`UPDATE mm_attempts SET result='{"points":60,"raw":100}'::jsonb WHERE day=${key} AND username='sun'`;
  const identical = (await today('river')).comparison;
  assert.equal(identical.deviation, 0);
  assert.match(chart(identical), /All 4 finishers scored 300/);
  assert.doesNotMatch(chart(identical), /<svg/);
  await sql`UPDATE mm_attempts SET result=NULL WHERE day=${key} AND username<>'river' AND game=${day.slots[0].id}`;
  const first = await today('river');
  assert.equal(first.comparison.count, 1);
  assert.match(chart(first.comparison), /first to finish/);
  assert.doesNotMatch(chart(first.comparison), /<svg/);
  await sql`UPDATE mm_attempts SET result='{"points":60,"raw":100}'::jsonb WHERE day=${key} AND result IS NULL`;
  assert.equal((await change('river','remove','sky')).status,200);
  assert.deepEqual((await list('sky')).friends,[]);
  assert.deepEqual(await board('sky'),['sky']);
  assert.deepEqual((await today('river')).leaders,[{username:'river',total:300,avatar:'fox'}]);
  await sql`UPDATE mm_logins SET expires=now() WHERE username='sky'`;
  assert.equal((await friends.GET(get('sky'))).status,401);
  console.log('Authentication, reserved profiles, session expiry, friends, private rankings and global ties OK');
}
module.exports = { register, get, headers, testAccounts };
