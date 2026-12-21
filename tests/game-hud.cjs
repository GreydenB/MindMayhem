const assert = require('node:assert/strict');
const { createElement } = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { Janus } = require('../src/play/Janus.tsx');
const { Equilibrium } = require('../src/play/Equilibrium.tsx');
const { RuneForge } = require('../src/play/RuneForge.tsx');
const { MemoryMatrix } = require('../src/games/memory/MemoryMatrix.tsx');
const { CURRENT_RULES_VERSION } = require('../src/play/engine.ts');

const challenge = { seed: 'progress', events: [], elapsed: 0, rulesVersion: CURRENT_RULES_VERSION };
function render(Game, props) {
  const html = renderToStaticMarkup(createElement(Game, { initialTier: 1, ...props }));
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  assert.doesNotMatch(text, /\btiers?\b/i, Game.name);
  return text;
}

// A timed run can continue beyond its planned difficulty progression.
const events = Array.from({ length: 30 }, (_, i) => [i * 200, '0']);
const timed = render(Janus, { challenge: { ...challenge, events, elapsed: 6000 } });
assert.match(timed, /Time 39\.0s Streak \d+ Score/);
assert.doesNotMatch(timed, /Round/);
assert.doesNotMatch(render(Equilibrium, { challenge }), /Round/);
assert.match(render(Janus, { untimed: true }), /Round 1\/25/);
assert.match(render(MemoryMatrix, { practice: true, dailyPracticeVersion: CURRENT_RULES_VERSION }), /Trial 1 \/ 8/);

// Rune Forge resumes on round two even though its difficulty jumps from 1 to 6.
const resumed = { ...challenge, events: [[100, 'giveup'], [200, 'continue']], elapsed: 200 };
assert.match(render(RuneForge, { challenge: resumed }), /Round 2 \/ 3/);
console.log('Timed, self-paced, daily practice and resumed game headers OK');
