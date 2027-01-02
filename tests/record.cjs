const assert = require('node:assert/strict');
const accounts = require('./accounts.cjs');
const { Run, range, random } = require('../src/play/engine.ts');
const { registry } = require('../src/play/registry.ts');
const { GAME_MAP, GAMES, categoriesOf, CATEGORIES } = require('../src/engine/categories.ts');
const { migrateRecords } = require('../src/engine/migration.ts');
const { computeFcrProfile: profile, sessionFcr, change, DAY, utcDay } = require('../src/engine/scoring.ts');
const { curate, featuredGames } = require('../src/engine/training.ts');
const { manifest } = require('../src/play/daily.ts');
const account = require('../api/profile.ts'),
  leaders = require('../api/leaderboard.ts');
const record = (id, gameId = 'janus', rawScore = 700, accuracy = 0.74, tierPlayed = 2, days = 0) => ({
  id,
  gameId,
  rawScore,
  accuracy,
  tierPlayed,
  summary: 'Finished',
  levelReached: 3,
  timestamp: Date.now() - days * DAY,
  category: GAME_MAP[gameId]?.category,
  cpi: 2000,
  fcr: 900000,
});
function localTests() {
  const { hasSeenTutorial, markTutorialSeen, clearTutorials } = require('../src/engine/storage.ts');
  const fresh = { username: null, gameTiers: { expedition: 1 }, records: [] };
  assert(!hasSeenTutorial(fresh, 'expedition'));
  assert(!hasSeenTutorial(fresh, 'janus'));
  markTutorialSeen(null, 'brain-shift');
  assert(hasSeenTutorial(fresh, 'janus'));
  assert(!hasSeenTutorial({ ...fresh, username: 'another' }, 'janus'));
  assert(hasSeenTutorial({ ...fresh, tutorials: ['oddity'] }, 'oddity'));
  assert(hasSeenTutorial({ ...fresh, gameTiers: { wildframe: 2 } }, 'wildframe'));
  assert(hasSeenTutorial({ ...fresh, records: [record('played', 'checkmate')] }, 'checkmate'));
  clearTutorials(null);
  assert(!hasSeenTutorial(fresh, 'janus'));
  const none = profile([]);
  assert.equal(none.overallFcr, null);
  assert(Object.values(none.categories).every((c) => c.fcr === null));
  const old = record('old', 'brain-shift');
  const migrated = migrateRecords([old, old]);
  assert.equal(migrated.length, 1);
  assert.equal(migrated[0].gameId, 'janus');
  assert.equal(migrated[0].fcr, sessionFcr(record(1)));
  const single = profile([record('1', 'checkmate')]);
  assert.equal(single.overallFcr, single.categories.strategy.fcr);
  assert.equal(single.overallFcr, single.categories.reasoning.fcr);
  assert.equal(single.categories.memory.fcr, null);
  const direct = record('2', 'kiln', 500, 0.4);
  const mixed = profile([direct, record('1', 'checkmate')]);
  assert.equal(mixed.overallFcr, Math.round((single.overallFcr + sessionFcr(direct)) / 2));
  assert.equal(mixed.categories.strategy.fcr, Math.round((single.overallFcr + 2 * sessionFcr(direct)) / 3));
  assert(sessionFcr(record('a', 'janus', 700, 0.75, 7)) > sessionFcr(record('a')));
  assert(sessionFcr(record('a', 'janus', 700, 0.5)) < sessionFcr(record('a')));
  assert(sessionFcr(record('a', 'janus', 1e8, 1, 100)) <= 1000);
  assert.equal(
    sessionFcr(record('s', 'kiln', GAME_MAP.kiln.benchmarkScore)),
    sessionFcr(record('t', 'janus', GAME_MAP.janus.benchmarkScore)),
  );
  const exp = record('j', 'expedition');
  assert(sessionFcr(exp) < sessionFcr({ ...exp, summary: 'Aster Vale discovered!' }));
  const base = range(9).map((i) => record('id' + i, 'janus', 450, 0.55, 1, 30 - i));
  const spike = record('top', 'janus', 2000, 1, 10);
  const first = profile(base),
    last = profile([...base, spike]);
  assert(last.overallFcr - first.overallFcr < 35);
  assert.equal(change(last, 7), last.overallFcr - first.overallFcr);
  assert.equal(change(last, 30), last.overallFcr - first.overallFcr);
  assert.equal(change(last, 31), null);
  assert.equal(change(last, 7, 'memory'), null);
  assert.deepEqual(last, profile([spike, ...base.reverse(), spike]));
  assert.equal(last.history.at(-1).overall, last.overallFcr);
  assert(
    profile([...base, ...range(6).map((i) => ({ ...spike, id: 'x' + i }))]).overallFcr >
      last.overallFcr + 100,
  );
  console.log('FCR normalization, migration, category weighting, outliers, history and improvement OK');

  const rng = random('tests only'),
    draw = () => rng.int(1000000) / 1000000;
  const weak = profile([record('1', 'janus', 10, 0.01, 1), record('2', 'crosswire', 1800, 1, 10)]);
  let janus = 0,
    cross = 0;
  for (let i = 0; i < 450; i++) {
    const show = featuredGames(i),
      prev = featuredGames(i - 1);
    assert.deepEqual(show, featuredGames(i));
    assert(!show.some((game) => game.id === 'checkmate'));
    assert.equal(new Set(show).size, 3);
    assert(!show.some((g) => prev.includes(g) || !g.implemented));
    const balanced = curate(none, [], [], draw);
    assert(!balanced.includes('checkmate'));
    assert.equal(balanced.length, 5);
    assert(new Set(balanced.flatMap((id) => categoriesOf(GAME_MAP[id]))).size >= 5);
    const focus = curate(weak, ['flexibility'], [], draw);
    assert(focus.filter((id) => categoriesOf(GAME_MAP[id]).includes('flexibility')).length >= 3);
    janus += Number(focus.includes('janus'));
    cross += Number(focus.includes('crosswire'));
    const next = curate(none, ['strategy', 'memory'], balanced, draw);
    assert.equal(new Set(next).size, 5);
    assert(!next.some((id) => balanced.includes(id) || GAME_MAP[id].persistent));
    assert(next.some((id) => categoriesOf(GAME_MAP[id]).includes('strategy')));
    assert(next.some((id) => categoriesOf(GAME_MAP[id]).includes('memory')));
  }
  assert(janus > cross + 35);
  assert(!featuredGames(2, [...GAMES, { id: 'future', implemented: false }]).some((g) => !g.implemented));
  console.log('450 rotations, balanced and multi-focus lineups, weak-game weighting and repeat avoidance OK');
}
module.exports = async (sql, setClock) => {
  setClock(Date.UTC(2027, 2, 5, 12));
  localTests();
  const initial = manifest('2027-03-05');
  const read = async (username = 'testfcr') => {
    const response = await account.GET(accounts.get(username));
    assert.equal(response.status, 200);
    return response.json();
  };
  const post = (params, username = 'testfcr') =>
    account.POST(
      new Request('http://localhost/api/profile', {
        method: 'POST',
        headers: accounts.headers(username),
        body: JSON.stringify({ username, ...params }),
      }),
    );
  async function observe(session, gameId, events, elapsed, username) {
    const origin = Date.now();
    const run = new Run(registry[gameId], session.seed, session.tier);
    let last = -1, challenge = session.challenge;
    for (const [i, [at, input]] of events.entries()) {
      run.advance(at);
      if (run.round !== last) {
        setClock(origin + at);
        const data = { action: 'observe', seed: session.seed, events: events.slice(0, i + 1), challenge };
        const response = await post(data, username);
        assert.equal(response.status, 200);
        challenge = (await response.json()).challenge;
        assert.notEqual(challenge, data.challenge);
        if (!i) assert.equal((await post(data, username)).status, 422, 'old receipt');
      }
      last = run.round;
      run.action(at, input);
    }
    setClock(origin + elapsed);
    return challenge;
  }
  const missing = await account.GET(new Request('http://localhost/api/profile?username=removed&restore=1'));
  assert.equal(missing.status, 401);
  assert.equal((await sql`SELECT username FROM mm_profiles WHERE username='removed'`).length, 0);
  const [a, b] = await Promise.all([read(), read()]);
  assert.deepEqual(a.training, b.training);
  assert.deepEqual(a.preferences, []);
  assert.equal(a.untimed, false);
  assert((await post({ action: 'preferences', preferences: [], untimed: true })).ok);
  assert.equal((await read()).untimed, true);
  assert.equal(a.overallFcr, null);
  assert.deepEqual(a.tutorials, []);
  assert.equal((await post({ action: 'tutorials', games: ['unknown'] })).status, 400);
  await Promise.all(['janus', 'oddity', 'janus'].map((id) => post({ action: 'tutorials', games: [id] })));
  const seen = await read();
  assert.deepEqual(seen.tutorials.sort(), ['janus', 'oddity']);
  assert.equal(seen.totalPlays, 0);
  assert.equal(seen.overallFcr, null);
  assert((await read('alice')).tutorials.includes('shapesmith'), 'Daily Five history survives a device change');
  assert.equal((await post({ action: 'preferences', preferences: ['unknown'] })).status, 400);
  assert((await post({ action: 'preferences', preferences: ['strategy', 'memory'] })).ok);
  assert.deepEqual((await read()).preferences, ['memory', 'strategy']);
  assert.equal((await read()).untimed, true);
  assert.deepEqual((await read()).training, a.training);
  const now = Date.now();
  setClock(now + DAY);
  const reset = await read();
  assert(!a.training.ids.some((id) => reset.training.ids.includes(id)));
  assert.equal(reset.training.day, utcDay());
  assert.deepEqual(initial, manifest('2027-03-05'));
  const pacePlayer = 'paced';
  await read(pacePlayer);
  assert((await post({ action: 'preferences', preferences: [], untimed: true }, pacePlayer)).ok);
  const sessionStart = await (await post({ action: 'begin', gameId: 'crosswire' }, pacePlayer)).json();
  assert.equal(sessionStart.untimed, true);
  const paced = new Run(registry.crosswire, sessionStart.seed, 1, [], undefined, true);
  const moves = [];
  while (!paced.result) {
    moves.push([paced.now + 5000, String(paced.state.count - 1)]);
    paced.action(...moves.at(-1));
  }
  setClock(Date.now() + paced.now);
  const saved = await post({ record: {
    gameId: 'crosswire',
    proof: { seed: sessionStart.seed, events: moves, elapsed: paced.now, untimed: true },
  } }, pacePlayer);
  const practice = await saved.json();
  assert.equal(practice.record.rawScore, paced.result.score);
  assert.equal(practice.ranked, false);
  assert.equal((await read(pacePlayer)).practiceTiers.crosswire, 2);
  assert.equal((await read(pacePlayer)).gameTiers.crosswire, undefined);
  assert.deepEqual((await (await leaders.GET(accounts.get(pacePlayer))).json()).entries, []);
  assert((await post({ action: 'preferences', preferences: [], untimed: false })).ok);
  const timed = await (await post({ action: 'begin', gameId: 'oddity' })).json();
  setClock(Date.now() + 1000);
  for (const events of [[[0, '0']], [[200, '0'], [200, '1']], [[50, '0']]]) {
    assert.equal((await post({ action: 'observe', seed: timed.seed, challenge: timed.challenge, events })).status, 422);
  }
  assert.equal(
    (await post({ overallFcr: 1000, gameTiers: { wildframe: 100 }, categoryFcr: { strategy: 1000 } })).status,
    400,
  );
  assert.equal((await post({ record: record('fake', 'wildframe') })).status, 422);
  const start = await (await post({ action: 'begin', gameId: 'wildframe' })).json();
  assert((await read()).tutorials.includes('wildframe'));
  assert.equal(start.tier, 1);
  const run = new Run(registry.wildframe, start.seed, start.tier);
  const events = [];
  while (!run.result) {
    const input = run.state.phase === 'ready' ? 'capture' : run.state.phase === 'review' ? 'next' : 'finish';
    events.push([run.now + 1000, input]);
    run.action(...events.at(-1));
  }
  const proof = { seed: start.seed, events, elapsed: run.now };
  const submission = { record: { ...record('bogus', 'wildframe', 1e10, 1, 100), proof } };
  assert.equal((await post(submission)).status, 422, 'future inputs');
  proof.challenge = await observe(start, 'wildframe', events, run.now);
  for (const changed of [{ untimed: true }, { reduced: true }, { challenge: start.challenge }]) {
    assert.equal((await post({ record: { gameId: 'wildframe', proof: { ...proof, ...changed } } })).status, 422);
  }
  assert.equal((await post(submission, 'alice')).status, 422, 'wrong player');
  for (const bad of [events.slice(0, 2), events.slice().reverse(), [[0, {}]]]) {
    assert.equal(
      (await post({ record: { gameId: 'wildframe', proof: { ...proof, events: bad } } })).status,
      422,
    );
  }
  const responses = await Promise.all([post(submission), post(submission)]);
  assert(responses.every((r) => r.ok));
  const settled = await read();
  assert.equal(settled.records.length, 1);
  assert.equal(settled.records[0].rawScore, run.result.score);
  assert.equal(settled.records[0].tierPlayed, 1);
  assert.equal(settled.overallFcr, sessionFcr(settled.records[0]));
  assert.equal(settled.categoryFcr.strategy, settled.overallFcr);
  assert.equal((await post(submission)).status, 200);
  assert.equal((await read()).totalPlays, 1);
  const ranking = async () =>
    (await (await leaders.GET(accounts.get('testfcr'))).json()).entries.find((e) => e.username === 'testfcr');
  await sql`INSERT INTO mm_records(id,username,game_id,category,ts,raw_score,accuracy,level_reached,tier_played,summary)
    VALUES('retired','testfcr','retired','memory',${Date.now()},1000,1,1,1,'old game')`;
  assert.equal((await ranking()).totalPlays, 1);
  assert.equal((await read()).totalPlays, 1);
  assert.equal((await ranking()).overallFcr, settled.overallFcr);
  const carry = record('legacy-local', 'brain-shift', 386, 1, 10);
  assert((await post({ action: 'import', records: [carry] })).ok);
  assert.equal((await read()).gameTiers.janus, undefined);
  assert.equal((await (await post({ action: 'begin', gameId: 'janus' })).json()).tier, 1);
  assert.equal((await read()).records.length, 2);
  assert.equal((await ranking()).overallFcr, settled.overallFcr);
  await sql`INSERT INTO mm_records(id,username,game_id,category,ts,raw_score,cpi,accuracy,level_reached,tier_played,summary)
 SELECT 'history'||n,'testfcr','brain-shift','attention',${Date.now()}::bigint-n*1000,800,1,.7,3,1,'legacy' FROM generate_series(1,405) n`;
  const history = await read();
  assert.equal(history.records.length, 407);
  assert.equal((await ranking()).totalPlays, 1, 'only verified ranked plays');
  assert(
    history.records.some((r) => r.id === 'history1' && r.gameId === 'janus' && r.category === 'flexibility'),
  );
  assert.equal(history.overallFcr, profile(history.records).overallFcr);
  assert.equal(
    (await ranking()).overallFcr,
    settled.overallFcr,
  );
  // Long-running games are verified using their saved state, independently
  // of both the regular replay log and any scores provided by the client.
  const { depart, dawn, expeditionScore } = require('../src/play/journal.ts');
  const j = { ...dawn(depart(utcDay() - 7), utcDay()), claimed: true, nextTier: 1 };
  await sql`INSERT INTO mm_expeditions(owner,state) VALUES ('player/testfcr',${JSON.stringify(j)}::jsonb)`;
  const claim = { gameId: 'expedition', proof: { rev: j.rev, day: j.start }, rawScore: 999999 };
  assert.equal((await post({ record: { ...claim, proof: { rev: j.rev + 1, day: j.start } } })).status, 422);
  const received = await (await post({ record: claim })).json();
  assert.equal(received.record.rawScore, expeditionScore(j, 1).score);
  assert.equal(received.record.completed, false);
  assert((await (await post({ record: claim })).json()).duplicate);
  assert.equal((await read()).records.length, 408);

  const player = 'testparallax';
  await read(player);
  const session = await (await post({ action: 'begin', gameId: 'parallax' }, player)).json();
  const tour = new Run(registry.parallax, session.seed, session.tier);
  const photos = [];
  while (!tour.result) {
    photos.push([tour.now + 1500, String(tour.state.town.answer)]);
    tour.action(...photos.at(-1));
    tour.advance(tour.due);
  }
  setClock(Date.now() + tour.now);
  const bulk = { seed: session.seed, challenge: session.challenge, events: photos };
  assert.equal((await post({ action: 'observe', ...bulk }, player)).status, 422, 'one challenge per round');
  assert.equal((await post({ record: { gameId: 'parallax', proof: { ...bulk, elapsed: tour.now } } }, player)).status,
    422, 'a completed log without server checkpoints is not ranked');
  const challenge = await observe(session, 'parallax', photos, tour.now, player);
  const journey = {
    record: {
      gameId: 'parallax',
      proof: { seed: session.seed, events: photos, elapsed: tour.now, challenge },
    },
  };
  assert.equal((await post(journey, player)).status, 200);
  assert((await (await post(journey, player)).json()).duplicate);
  const after = await read(player);
  assert.equal(after.gameTiers.parallax, 2);
  assert.equal(after.totalPlays, 1);
  assert.equal(after.categoryFcr.reasoning, after.overallFcr);
  assert.equal(after.categoryFcr.speed, after.overallFcr);
  assert.equal(after.records[0].rawScore, 1000);

  // A second device finishes an old Tier 2 run after this player has
  // already reached the cap. Keep both the actual play tier and the win.
  const delayed = await (await post({ action: 'begin', gameId: 'parallax' }, player)).json();
  assert.equal(delayed.tier, 2);
  await sql`UPDATE mm_profiles SET ranked_tiers='{"parallax":10}'::jsonb WHERE username=${player}`;
  const stale = new Run(registry.parallax, delayed.seed, delayed.tier);
  const misses = [];
  while (!stale.result) {
    misses.push([stale.now + 1000, String((stale.state.town.answer + 1) % 4)]);
    stale.action(...misses.at(-1));
    stale.advance(stale.due);
  }
  const later = await observe(delayed, 'parallax', misses, stale.now, player);
  const late = await (await post({
    record: { gameId: 'parallax', proof: { seed: delayed.seed, events: misses, elapsed: stale.now, challenge: later } },
  }, player)).json();
  assert.equal(late.record.tierPlayed, 2);
  assert.equal(late.nextTier, 10);
  assert.equal((await read(player)).gameTiers.parallax, 10);
  assert.equal((await (await post({ action: 'begin', gameId: 'parallax' }, player)).json()).tier, 10);

  console.log(
    'Server FCR replay, forged input rejection, duplicate writes, 407-play migration, preferences and day rollover OK',
  );
};
