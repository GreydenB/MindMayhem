const assert = require('node:assert/strict');
const { range, random, Run } = require('../src/play/engine.ts');
const { GAME_MAP, GAMES, categoriesOf, CATEGORIES } = require('../src/engine/categories.ts');
const { computeBrainProfile } = require('../src/engine/scoring.ts');
const { registry } = require('../src/play/registry.ts');
const { manifest } = require('../src/play/daily.ts');
const { schedule, ordersFor } = require('../src/play/rules/Kiln.ts');
const { spend, strategies, forecast, revised } = require('../src/play/rules/Stormwatch.ts');
const { continuation, guides } = require('../src/play/rules/Wildframe.ts');
const { depart, move, dawn, complete, dayMs, expeditionScore, options } = require('../src/play/journal.ts');
const close = (a, b) => assert(Math.abs(a - b) < 1e-7, a + ' vs ' + b);
const act = (r, input) => r.action(r.now + 100, String(input));

assert.equal(CATEGORIES.length, 6);
assert.equal(new Set(GAMES.map((g) => g.id)).size, GAMES.length);
for (const [id, primary, secondary] of [
  ['pirates-journey', 'reasoning', 'strategy'],
  ['pack-and-fold', 'speed', 'reasoning'],
  ['shadow-trail', 'memory', 'speed'],
]) {
  assert.deepEqual(categoriesOf(GAME_MAP[id]), [primary, secondary]);
  const profile = computeBrainProfile([{ category: primary, gameId: id, cpi: 1000, timestamp: Date.now() }]);
  assert.equal(profile.categories[primary].gamesPlayed, 1);
  assert.equal(profile.categories[secondary].gamesPlayed, 0);
  assert.equal(profile.totalPlays, 1);
}
const pool = new Set(range(300).flatMap((i) => manifest('pool' + i).slots.map((s) => s.category)));
assert.equal(pool.size, 6);
console.log('Strategy discovery and primary-only progress OK');

function inlay(r, extra, delay) {
  while (!r.result) {
    const s = r.state;
    for (const i of s.order) {
      const turns = s.minimum[i];
      const dir = s.angles[i] <= 180 ? 'left' : 'right';
      for (let j = 0; j < turns; j++) act(r, dir);
      if (extra) {
        act(r, 'left');
        act(r, 'right');
        extra = false;
      }
      r.action(r.now + delay, String(i));
      assert(s.locked[i]);
    }
    r.advance(r.due);
  }
  return r.result.score;
}
const { legacyRules } = require('../src/play/rules/Shapesmith.ts');
const legacy = inlay(new Run(legacyRules, 'demo', 3), true, 50000);
assert.equal(inlay(new Run(registry.shapesmith, 'demo', 3), false, 50000), legacy);
assert.equal(inlay(new Run(registry.shapesmith, 'demo', 3), true, 50000), legacy - 16);
assert(inlay(new Run(registry.shapesmith, 'demo', 3), false, 1) > legacy);
console.log('Shapesmith shortest paths, penalties, speed and legacy scoring OK');

// Independent exhaustive allocation by calendar bitmaps, including idle turns.
function brute(orders, ovens, i = 0) {
  if (i === orders.length) return 0;
  let best = brute(orders, ovens, i + 1);
  const o = orders[i];
  for (let t = o.start; t <= o.due - o.length + 1; t++) {
    const slot = ((1 << o.length) - 1) << t;
    ovens.forEach((mask, j) => {
      if (mask & slot) return;
      const copy = ovens.slice();
      copy[j] |= slot;
      best = Math.max(best, o.reward + brute(orders, copy, i + 1));
    });
  }
  return best;
}
for (let seed = 0; seed < 18; seed++) {
  const { orders, end } = ordersFor(1, 0, random('kiln' + seed));
  for (const n of [1, 2])
    assert.equal(schedule(orders, end)(range(n).fill(1), 0).value, brute(orders, range(n).fill(0)));
}
for (const t of [1, 4, 7, 10]) {
  const r = new Run(registry.kiln, 'work', t);
  while (!r.result) {
    const s = r.state;
    assert.equal(s.ovens.length, t >= 7 ? 2 : 1);
    for (const o of s.orders) assert(o.start + o.length - 1 <= o.due && o.due <= s.end);
    if (s.review) {
      assert.equal(s.earned, s.target);
      assert.equal(s.tip, '');
      act(r, 'next');
      continue;
    }
    const free = s.ovens.map((o) => o.free).sort((a, b) => a - b);
    const { pick } = schedule(s.orders, s.end)(free, s.used);
    act(r, pick < 0 ? 'wait' : pick);
    assert(r.now < 30000);
  }
  assert.equal(r.result.score, 1000);
}
const two = new Run(registry.kiln, 'wait', 10);
act(two, 'wait');
assert(two.state.ovens.every((o) => o.free === 2 && o.item === -1));
const idle = new Run(registry.kiln, 'work', 1);
while (!idle.state.review) act(idle, 'wait');
assert(idle.state.tip && !idle.state.earned);
console.log('Kiln exhaustive one- and two-oven calendars and campaign play OK');

function expected(f, mask) {
  return f.rows
    .map((row) => row.losses.filter((_, i) => mask & (1 << i)).reduce((a, b) => a + b, 0) * row.chance * 0.01)
    .reduce((a, b) => a + b, 0);
}
const stages = [forecast(9, random('day1')), forecast(9, random('day2'))];
const plans = strategies(stages)(0, 0, stages[0]);
for (const plan of plans.plans) {
  const tomorrow = [-1, 1].map((sign) => {
    const day = revised(stages[1], sign);
    return Math.max(
      ...range(16)
        .filter((mask) => !(plan.carry & mask) && spend(day, mask) <= 4)
        .map((mask) => expected(day, mask | plan.carry)),
    );
  });
  close(plan.total, expected(stages[0], plan.mask) + (tomorrow[0] + tomorrow[1]) / 2);
}
for (let t = 1; t <= 10; t++) {
  const r = new Run(registry.stormwatch, 'town', t);
  assert.equal(r.state.days.length, t <= 2 ? 3 : t < 6 ? 4 : 5);
  while (!r.result) {
    const s = r.state;
    if (t >= 8) act(r, 'update');
    assert.equal(
      s.outlook.rows.reduce((v, row) => v + row.chance, 0),
      100,
    );
    assert.equal(
      s.outlook.rows.some((row) => row.events.length === 2),
      t >= 6,
    );
    for (const plan of s.analysis.plans) close(plan.today, expected(s.outlook, plan.mask | s.built));
    const best = s.analysis.best;
    for (let i = 0; i < 4; i++) if (best.mask & (1 << i)) act(r, i);
    act(r, 'commit');
    assert.equal(s.phase, 'review');
    assert(s.result >= 0);
    act(r, 'next');
    assert.equal(s.built, best.carry);
  }
  assert.equal(r.result.score, 1000);
}
console.log('Stormwatch joint outcomes, persistent work and conditional lookahead OK');

close(continuation(guides[0], 1), 60);
close(continuation(guides[0], 2), 72);
for (const g of guides) {
  let previous = 0;
  for (let n = 1; n <= 15; n++) {
    const v = continuation(g, n);
    assert(v >= previous && v <= 100);
    previous = v;
  }
}
for (const t of [1, 5, 10]) {
  const r = new Run(registry.wildframe, 'photo', t);
  while (!r.result) {
    const s = r.state;
    assert(s.shots.length >= 8 && s.shots.length <= 15);
    if (s.phase === 'album') act(r, 'finish');
    else if (s.phase === 'review') act(r, 'next');
    else act(r, s.shots[s.index] >= continuation(s.guide, s.shots.length - s.index - 1) ? 'capture' : 'pass');
  }
  assert.equal(r.result.score, 1000);
  assert.equal(r.state.album.length, 5);
}
const merits = [20, 100].map((x) => {
  const r = new Run(registry.wildframe, 'same', 5);
  r.state.shots.fill(x, 1);
  act(r, 'capture');
  return r.points;
});
assert.equal(merits[0], merits[1]);
const last = new Run(registry.wildframe, 'last', 1);
while (last.state.phase === 'ready') act(last, 'pass');
assert.equal(last.state.album[0].quality, last.state.shots.at(-1));
assert.equal(last.state.index, last.state.shots.length - 1);
console.log('Wildframe optimal policy, undisclosed shots and forced capture OK');

for (let start = 1; start <= 100; start++) {
  let s = depart(start);
  const offer = move(s, 'opportunity');
  assert.equal(offer.actions, 2);
  assert.equal(move(offer, 'opportunity'), offer);
  assert(!dawn(offer, start + 1).opportunityUsed);
  const branch = move(s, 'camp');
  assert.equal(branch.camps, 1);
  assert.equal(dawn(branch, start + 1).energy, 11);
  assert.equal(dawn(s, start + 1).energy, 9);
  while (!complete(s)) {
    if (!s.actions) {
      s = dawn(s, start + s.day);
      continue;
    }
    const priorities = ['canoe', 'materials', 'camp', 'food', 'explore', 'survey', 'rest'];
    const next = priorities.find((id) => {
      if (id === 'materials' && (s.materials >= 3 || s.camps)) return false;
      if (id === 'camp' && s.camps) return false;
      if (id === 'food' && s.food >= 2) return false;
      return options(s).some((op) => op.id === id && !op.disabled);
    });
    assert(next);
    s = move(s, next);
  }
  assert.equal(s.distance, 20);
  assert(expeditionScore(s, 1).score >= 900);
  assert.equal(move(s, 'rest'), s);
}
console.log('Expedition completed in 100 seeded campaigns OK');

exports.testCampaign = async (post, setClock) => {
  const api = require('../api/expedition.ts');
  const begin = Date.UTC(2027, 0, 1, 12);
  setClock(begin);
  const send = (action, rev, username = 'alice') => post({ action, rev, username }, api);
  const get = async (action = 'read', rev, user) => (await send(action, rev, user)).json();
  assert.equal((await get()).journal, null);
  let { journal } = await get('start', 0);
  const bob = await get('start', 0, 'bob');
  assert.deepEqual(journal, bob.journal);
  assert.equal((await send('start', journal.rev)).status, 409);
  const race = await Promise.all([send('explore', journal.rev), send('camp', journal.rev)]);
  assert.deepEqual(race.map((r) => r.status).sort(), [200, 409]);
  journal = (await get()).journal;
  assert.equal(journal.actions, 2);
  for (const action of ['rest', 'explore']) journal = (await get(action, journal.rev)).journal;
  assert.equal(journal.actions, 0);
  assert.equal((await send('rest', journal.rev)).status, 409);
  assert.deepEqual((await get()).journal, journal);
  setClock(begin + dayMs);
  assert.equal((await send('rest', journal.rev)).status, 409);
  journal = (await get()).journal;
  assert.equal(journal.actions, 3);
  assert.equal(journal.day, 2);
  assert.deepEqual((await get()).journal, journal);
  setClock(begin + 7 * dayMs);
  journal = (await get()).journal;
  assert(complete(journal));
  assert.equal((await send('start', journal.rev)).status, 409);
  const receipt = await get('claim', journal.rev);
  assert(receipt.awarded);
  assert.equal((await send('claim', receipt.journal.rev)).status, 409);
  assert.equal((await get('start', receipt.journal.rev)).journal.day, 1);
  console.log('Expedition PostgreSQL persistence, two devices, rollover and final claim OK');
};

exports.testDaily = async (post, sql, setClock) => {
  // Resume an in-flight v5 Shapesmith log. Its final score must exclude both
  // the speed award and the extra-turn deductions introduced by v6.
  const oldDate = '2027-02-01';
  const shape = { category: 'reasoning', id: 'shapesmith', level: 3, seed: 'old-inlay', target: 1112 };
  const previous = { ...manifest(oldDate), rulesVersion: 5 };
  previous.slots = [shape, ...previous.slots.filter((s) => s.category !== 'reasoning').slice(0, 4)];
  await sql`INSERT INTO mm_daily(day,data) VALUES (${oldDate},${JSON.stringify(previous)}::jsonb)`;
  const started = Date.parse(oldDate) + 1000;
  await sql`INSERT INTO mm_attempts(day,username,game,version,started,events)
    VALUES (${oldDate},'alice','shapesmith','5.1',${started},'[[100,"left"],[200,"right"]]'::jsonb)`;
  setClock(started + 250);
  const resume = await (await post({ action: 'start', date: oldDate, game: 'shapesmith' })).json();
  assert.equal(resume.rulesVersion, 5);
  assert.equal(resume.events.length, 2);
  const session = new Run(legacyRules, resume.seed, shape.level, resume.events);
  const action = session.action.bind(session);
  session.action = (ms, input) => {
    resume.events.push([ms, input]);
    action(ms, input);
  };
  const score = inlay(session, false, 50);
  setClock(started + session.now);
  const ended = await (
    await post({ action: 'finish', date: oldDate, game: 'shapesmith', events: resume.events })
  ).json();
  assert.equal(ended.result.raw, score);

  for (const game of ['kiln', 'stormwatch', 'wildframe']) {
    const day = range(240)
      .map((i) => manifest(new Date(Date.UTC(2028, 0, i + 1)).toISOString().slice(0, 10)))
      .find((m) => m.slots.some((s) => s.id === game));
    const slot = day.slots.find((s) => s.id === game);
    const date = day.date,
      start = Date.parse(date) + 1000;
    const send = async (action, events) => {
      const response = await post({ date, game, action, events });
      assert.equal(response.status, 200);
      return response.json();
    };
    setClock(start);
    const fresh = await send('start');
    assert.equal(fresh.rulesVersion, 6);
    const events = [];
    const r = new Run(registry[game], fresh.seed, slot.level);
    while (!r.result) {
      const s = r.state;
      let input;
      if (game === 'kiln') input = s.review ? 'next' : 'wait';
      if (game === 'stormwatch')
        input = s.phase === 'update' ? 'update' : s.phase === 'review' ? 'next' : s.mask ? 'commit' : '0';
      if (game === 'wildframe')
        input = s.phase === 'album' ? 'finish' : s.phase === 'ready' ? 'capture' : 'next';
      events.push([r.now + 100, input]);
      act(r, input);
      setClock(start + r.now);
      if (events.length === 2) {
        await send('save', events);
        const checkpoint = await send('start');
        assert.deepEqual(
          new Run(registry[game], checkpoint.seed, slot.level, checkpoint.events).state,
          r.state,
        );
      }
      assert(events.length < 150);
    }
    const result = await send('finish', events);
    assert.equal(result.result.raw, r.result.score);
    assert.deepEqual(await send('start'), result);
  }
  console.log('Stored v5 Shapesmith attempt and all three v6 Strategy games replayed through Daily API OK');
};
