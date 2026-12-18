const assert = require('node:assert/strict');
const { Run, range } = require('../src/play/engine.ts');
const { laws, compatible, compare, features } = require('../src/play/rules/runeLaws.ts');

// Independent oracle in specification order. Exercise both orientations of
// every numeric relationship, especially 1 and 2 (adjacent AND double).
function expected(s, c, g, x, y) {
  const n = x === y,
    face = [s, c, g].filter(Boolean).length,
    total = face + Number(n);
  return [
    s,
    !s,
    c,
    !c,
    g,
    !g,
    n,
    !n,
    total === 4,
    total === 0,
    s && c,
    s && g,
    s && n,
    c && g,
    c && n,
    g && n,
    !s && !c,
    !s && !g,
    !s && !n,
    !c && !g,
    !c && !n,
    !g && !n,
    s && !c,
    !s && c,
    s && !g,
    !s && g,
    s && !n,
    !s && n,
    c && !g,
    !c && g,
    c && !n,
    !c && n,
    g && !n,
    !g && n,
    s || c,
    s || g,
    s || n,
    c || g,
    c || n,
    g || n,
    s !== c,
    s !== g,
    s !== n,
    c !== g,
    c !== n,
    g !== n,
    total === 1,
    total === 2,
    total === 3,
    total >= 2,
    total >= 3,
    total <= 1,
    s && (c || g),
    c && s !== g,
    n && !s && !c,
    face === 1 && !n,
    face === 2 && n,
    Number(s && c) + Number(g && n) === 1,
    s && Math.abs(x - y) === 1,
    !c && g && Math.max(x, y) === 2 * Math.min(x, y),
  ];
}

assert.equal(laws.length, 60);
assert.deepEqual(
  [1, 2, 3, 4, 5, 6].map((t) => laws.filter((l) => l.tier === t).length),
  [10, 12, 12, 12, 6, 8],
);
const truth = laws.map(() => '');
for (const shape of [0, 1])
  for (const color of [0, 1])
    for (const symbol of [0, 1])
      for (let x = 1; x <= 9; x++)
        for (let y = 1; y <= 9; y++) {
          const pair = {
            left: { shape: 0, color: 0, symbol: 0, number: x },
            right: { shape, color, symbol, number: y },
          };
          const answers = expected(!shape, !color, !symbol, x, y);
          laws.forEach((l, i) => {
            assert.equal(l.id, i + 1);
            assert.equal(compatible(l.id, pair), answers[i], 'Rule ' + l.id + ' ' + JSON.stringify(pair));
            truth[i] += Number(answers[i]);
          });
        }
assert.equal(new Set(truth).size, 60);
assert(truth.every((row) => row.includes('1') && row.includes('0')));
console.log('Rune Forge: 60 distinct predicates × 648 inputs OK');
const { rules } = require('../src/play/rules/RuneForge.ts');
const { makeLab, nextComparison, record } = require('../src/play/rules/runeEvidence.ts');
const { random } = require('../src/play/engine.ts');
const fitsLog = (l, log) => log.every((h) => compatible(l.id, h) === h.compatible);
for (const law of laws) {
  for (let i = 0; i < 20; i++) {
    const rng = random('library-' + law.id + '-' + i);
    const lab = makeLab(law.id, rng);
    const peers = laws.filter((l) => l.tier === law.tier && l !== law);
    assert(peers.some((l) => fitsLog(l, lab.history.slice(0, 2))));
    assert(!peers.some((l) => fitsLog(l, lab.history)));
    assert(lab.examples >= 4 && lab.examples <= 6);
    assert(Math.abs(lab.history.filter((h) => h.compatible).length * 2 - lab.examples) <= 1);
    const unique = new Set();
    for (let j = 1; j <= 24; j++) {
      const pair = nextComparison(lab, rng);
      record(lab, pair);
      assert(Math.abs(lab.balance) <= 2);
      if (j === 5) {
        assert.equal(Math.abs(lab.balance), 1);
        assert.deepEqual(
          laws.filter((l) => fitsLog(l, lab.history)).map((l) => l.id),
          [law.id],
        );
      }
    }
    for (const h of lab.history) {
      const key = [h.left, h.right]
        .map((r) => features.map((f) => r[f]).join())
        .sort()
        .join('/');
      assert(!unique.has(key));
      unique.add(key);
      assert.equal(compatible(law.id, h), h.compatible);
    }
    const rows = lab.history.map((h) => compare(h));
    assert(features.every((f) => rows.some((p) => p[f]) && rows.some((p) => !p[f])));
    if (law.id === 59) assert(rows.some((p) => p.shape && p.adjacent && !p.double));
    if (law.id === 60) assert(rows.some((p) => !p.color && p.symbol && p.double && !p.adjacent));
    if (law.id === 58) assert(rows.some((p) => features.every((f) => p[f])));
  }
}
console.log('Rune Forge: 1,200 seeded lessons, counterexamples, balance and unique pairs OK');

const played = new Set();
for (let tier = 1; tier <= 10; tier++) {
  for (let i = 0; i < 90; i++) {
    const seed = 'forge-session-' + tier + '-' + i,
      log = [];
    const r = new Run(rules, seed, tier);
    const send = (input) => {
      log.push([r.now + 250, input]);
      r.action(...log[log.length - 1]);
    };
    const seen = new Set();
    for (let level = 0; level < 3; level++) {
      const s = r.state,
        law = laws[s.lab.rule - 1];
      assert.equal(law.tier, Math.min(6, tier + level));
      assert(!seen.has(law.id));
      played.add(law.id);
      seen.add(law.id);
      assert.equal(r.streak, 0);
      if (i === 0) send('continue');
      const initial = s.lab.history.length;
      const comparisons = 10 + Math.max(0, tier - 6);
      for (let j = 0; j < comparisons; j++) {
        const ok = j !== 4;
        const actual = compatible(law.id, s.current);
        send(ok === actual ? 'yes' : 'no');
        assert.equal(r.streak, j < 4 ? j + 1 : j - 4);
        assert.equal(s.phase, 'feedback');
        assert.equal(s.lab.history.at(-1).compatible, actual);
        send('yes');
        assert.equal(s.lab.history.length, initial + j + 1);
        if (j === 4 && i === 0) assert.deepEqual(new Run(rules, seed, tier, log).state, r.state);
        r.advance(r.due);
        assert.equal(s.phase, j === comparisons - 1 ? 'reveal' : 'question');
      }
      r.advance(r.now + 60000);
      send('no');
      assert.equal(r.round, level);
      assert.equal(s.phase, 'reveal');
      assert.equal(s.lab.history.length, initial + comparisons);
      assert.equal(laws[s.lab.rule - 1].text, law.text);
      send('continue');
    }
    assert.equal(r.result.mistakes, 3);
    assert.equal(r.attempts, 30 + 3 * Math.max(0, tier - 6));
    assert.deepEqual(new Run(rules, seed, tier, log).result, r.result);
  }
}
assert.equal(played.size, 60);
console.log('Rune Forge: progression, resets, gated reveals and replay for all 60 rules OK');
