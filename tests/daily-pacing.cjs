const assert = require('node:assert/strict');
const { Run, range } = require('../src/play/engine.ts');
const { manifest, normalize, scale } = require('../src/play/daily.ts');
const { registry } = require('../src/play/registry.ts');
const { answer } = require('./pace.cjs');

const daily = (id, seed, version) => new Run(registry[id], seed, 1, [], version, false, true);

// Design budgets in ms per answer, excluding forced study, reveal and animation time.
// A circuit includes all the links and the submit action.
const budgets = {
  janus: 1550, 'split-axis': 1400, vanguard: 1100, 'snap-twin': 1100,
  crosswire: 1200, windward: 1250, 'shadow-trail': 1700, 'split-even': 950,
  'wake-memory': 1500, 'pack-and-fold': 3100, oddity: 3700, constellations: 3300,
};
function simulate(id, ms, version) {
  const r = daily(id, 'pacing', version);
  while (!r.result) {
    const s = r.state;
    if (r.round < r.warmup || s.fold || s.pulse ||
        ['study', 'shut', 'review', 'scan', 'jump'].includes(s.phase)) {
      assert(Number.isFinite(r.due), id);
      r.advance(r.due);
    } else if (r.now + ms >= r.due) {
      // Let the deadline expire. Never submit an answer computed for the previous board.
      r.advance(r.due);
    } else {
      const inputs = [answer[id](s)].flat();
      for (const input of inputs) r.action(r.now + Math.round(ms / inputs.length), String(input));
    }
  }
  assert.equal(r.now, 45000, id);
  return r.result;
}

for (const [id, ms] of Object.entries(budgets)) {
  const scores = [0.8, 1, 1.3].map(factor => {
    const result = simulate(id, Math.round(ms * factor));
    assert.equal(result.mistakes, 0, id + ' timed out at ' + factor);
    return normalize({ target: scale[id][2] }, result);
  });
  assert.equal(scores[0], 100, id);
  assert(scores[1] >= 85, id + ' ' + scores);
  assert(scores[2] >= 55 && scores[2] < scores[1], id + ' ' + scores);
}
assert.equal(simulate('janus', budgets.janus, 12).mistakes, 5);
assert(simulate('janus', 3300).mistakes > 0);

// The continuous games use active time, including the final seconds of the run.
for (const [id, field, minimum] of [['train-of-thought', 'change', 1400], ['steam-and-pour', 'next', 2000]]) {
  const r = daily(id, 'continuous');
  let last = 0;
  while (!r.result) {
    const next = r.state[field];
    r.advance(r.due);
    if (r.state[field] !== next) {
      assert(r.now - last >= minimum, id);
      last = r.now;
    }
  }
  assert(last > 40000, id);
  if (field === 'change') assert(r.now - last >= minimum);
  assert.equal(r.level, 10);
}

// Check the mix well past the last difficulty increase, even at very high speed.
for (const seed of range(100)) {
  const r = daily('janus', 'words-' + seed);
  let lastLong = -10, previous;
  for (let block = 0; block < 10; block++) {
    let long = 0, even = 0, vowel = 0;
    for (let k = 0; k < 8; k++) {
      const { word, top, limit } = r.state;
      assert(word.length >= 3 && word.length <= 7);
      if (word.length > 5) {
        assert(r.round - lastLong >= 3);
        lastLong = r.round;
        long++;
      }
      even += Number(word.length % 2 === 0);
      vowel += Number(/^[aeiou]/.test(word));
      const switched = previous !== undefined && previous !== top;
      assert(limit >= 2250 + (switched ? 200 : 0) + (top && word.length > 5 ? 300 : 0));
      assert.equal(r.due - r.now, limit);
      previous = top;
      r.action(r.now + 500, String(answer.janus(r.state)));
    }
    assert.equal(long, Math.min(block, 2));
    assert.equal(even, 4);
    assert.equal(vowel, 4);
  }
}

// An input just after expiry should cost one miss, including on server replay.
for (const id of ['janus', 'split-axis', 'vanguard', 'snap-twin']) {
  const r = daily(id, 'late');
  if (id === 'snap-twin') r.advance(r.due);
  const deadline = r.due;
  r.action(deadline + 60, '0');
  assert.equal(r.attempts, 1, id);
  assert.equal(r.correct, 0, id);
  const events = [[deadline + 60, '0'], [deadline + 500, String(answer[id](r.state))]];
  r.action(...events[1]);
  assert.equal(r.correct, 1, id);
  const replay = new Run(registry[id], r.seed, 10, events, undefined, false, true);
  assert.deepEqual(replay.state, r.state, id);
  assert.equal(replay.points, r.points, id);
}

// Published V12 lineups, including the original Janus sequence, remain replayable.
const slot = manifest('2026-12-21').slots.find(s => s.id === 'janus');
const old = daily('janus', slot.seed, 12);
for (let i = 0; i < 24; i++) old.next();
assert.equal(old.level, 10);
assert.equal(old.state.limit, 1512);
assert.deepEqual(range(7).map(() => {
  const { word } = old.state;
  old.next();
  return word;
}), ['animal', 'octagon', 'compass', 'mountain', 'alliance', 'festival', 'emerald']);
console.log('Daily response budgets, Janus word spacing, late taps and v12 pacing OK');
