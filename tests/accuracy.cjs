const assert = require('node:assert/strict');
const { Run, range } = require('../src/play/engine.ts');
const { manifest, dailyOutcome } = require('../src/play/daily.ts');
const { registry } = require('../src/play/registry.ts');
const { orders, fits } = require('../src/play/rules/OrderUp.ts');
const { guestAttempt, withGuestProgress } = require('../src/components/guestDaily.ts');
const { formatAccuracy } = require('../src/engine/scoring.ts');

// Three wrong arrangements and one accidental double tap, with a fixed speed bonus.
function playTables(slot, version) {
  const run = new Run(registry[slot.id], slot.seed, 1, [], version, false, true);
  const events = [];
  const press = (input, at = run.now + 50) => {
    events.push([at, input]);
    run.action(at, input);
  };
  const arrange = order => order.forEach((meal, i) => press('drop:' + meal + ':' + i));
  while (!run.result) {
    const s = run.state;
    const boards = orders(s.tray);
    const answer = boards.find(order => s.clues.every(c => fits(order, c)));
    if (run.round === 0) {
      for (const order of boards.filter(order => order !== answer).slice(0, 3)) {
        arrange(order);
        press('serve', run.now + 1000);
      }
      press('serve', run.now + 80);
    }
    if (answer) arrange(answer);
    press(answer ? 'serve' : 'none', run.since + 15000 + s.tray.length * 4500 - 26 * 260);
    assert(s.served);
    run.advance(run.due);
  }
  return { run, events, outcome: dailyOutcome(slot, run.result) };
}

module.exports = async (post, load, setClock) => {
  const date = range(100).map(i => manifest(new Date(Date.UTC(2028, 0, 1 + i)).toISOString().slice(0, 10)))
    .find(day => day.slots.some(s => s.id === 'plot-line')).date;
  const now = Date.parse(date + 'T12:00Z');
  setClock(now);
  const game = 'plot-line';
  const guest = await load('');
  const entry = guest.slots.find(s => s.id === game);
  const slot = { ...entry, seed: entry.guestSeed };
  const legacy = playTables(slot, 13).outcome;
  assert.equal(legacy.raw, 1065);
  assert.equal(legacy.points, 71);
  assert.equal(legacy.accuracy, 5 / 9);
  const { run, events, outcome } = playTables(slot);
  assert.equal(run.result.mistakes, 3);
  assert.deepEqual(outcome.answers, { correct: 5, attempts: 8 });
  assert.equal(outcome.accuracy, 5 / 8);
  assert.equal(formatAccuracy(outcome.accuracy), '62.5%');
  assert.equal(outcome.raw, 1100);
  assert.equal(outcome.points, 75);
  const local = guestAttempt(entry);
  for (const event of events) local.challenge.onAction(event);
  await local.flush(run.result);
  assert.deepEqual(withGuestProgress(guest).slots.find(s => s.id === game).outcome, outcome);
  const send = async (action, data = {}) => (await post({ action, game, date, playRounds: true, ...data })).json();
  const start = await send('start');
  assert.equal(start.seed, slot.seed);
  const prefix = events.slice(0, 13);
  const elapsed = prefix.at(-1)[0];
  setClock(now + elapsed);
  await send('pause', { events: prefix, elapsed });
  assert.deepEqual((await send('start')).events, prefix);
  setClock(now + run.now);
  assert.deepEqual((await send('finish', { events, elapsed: run.now })).result, outcome);
  assert.deepEqual((await load()).slots.find(s => s.id === game).outcome, outcome);

  const lab = new Run(registry['low-tide'], 'repeat', 1);
  for (let round = 0; round < 4; round++) {
    lab.advance(lab.due);
    const pick = String(lab.state.tray[0]);
    lab.action(lab.now, pick);
    lab.action(lab.due, pick);
    lab.advance(lab.due);
  }
  assert.equal(lab.result.accuracy, 4 / 8, 'unseen specimens are not guesses');
  const cups = new Run(registry['bellhop-tally'], 'cup-misses', 1);
  while (!cups.result) {
    const s = cups.state;
    if (s.phase === 'pick') cups.action(cups.now, String((s.slots[0] + 1) % 3));
    else if (s.phase === 'ask') cups.action(cups.now, s.bag[s.qColor] >= s.qty ? '0' : '1');
    else cups.advance(cups.due);
  }
  assert.equal(cups.result.accuracy, 5 / (5 + cups.state.cupPicks));
  assert.equal(cups.result.mistakes, cups.state.cupPicks);
  console.log('Order Up replay, guest and official accuracy, examination and cup counts OK');
};
