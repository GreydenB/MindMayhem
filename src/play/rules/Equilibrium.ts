import { type Rules, type Run, choice } from '../engine.js';
type State = {
  x: number;
  v: number;
  tilt: number;
  force: number;
  nextWind: number;
  falls: number;
  respawn: number;
  balanced: number;
  symbol: number;
  target: number;
  change: number;
  trial: number;
  hit: boolean;
  falseHits: number;
  misses: number;
};
function present(r: Run<State>, s: State) {
  const a = r.rng('symbol', s.trial);
  if (!s.trial) s.target = a.int(4);
  else if (r.level >= 6 && s.trial % 7 === 0) s.target = (s.target + 1 + a.int(3)) % 4;
  const match = r.rng('quota', Math.floor(s.trial / 4)).int(4) === s.trial % 4;
  s.symbol = match ? s.target : r.level >= 4 && a.chance(0.48) ? s.target + 4 : (s.target + 1 + a.int(3)) % 4;
  s.hit = false;
  s.trial++;
  r.since = r.now;
  const interval = r.dailyWindow(1900 - r.level * 80, 1820, 1400);
  s.change = r.now + Math.min(45000 - r.now, interval);
  if (45000 - s.change < (r.pacedDaily ? 1400 : 800)) s.change = 45000;
}
function closeTrial(r: Run<State>) {
  const s = r.state;
  if (s.symbol === s.target && !s.hit) {
    s.misses++;
    r.judge(false, 0, 'Missed match');
  }
}
function score(r: Run<State>) {
  const s = r.state,
    precision = r.correct / Math.max(1, r.attempts),
    balance = Math.max(0, s.balanced / 45000 - s.falls * 0.045);
  r.points = 1200 * precision * balance;
}
export const rules: Rules<State> = {
  duration: 45000,
  init(r) {
    const s = {
      x: 0,
      v: 0,
      tilt: 0,
      force: 0,
      nextWind: 0,
      falls: 0,
      respawn: 0,
      balanced: 0,
      symbol: 0,
      target: 0,
      change: 0,
      trial: 0,
      hit: false,
      falseHits: 0,
      misses: 0,
    };
    present(r, s);
    r.wait(20);
    return s;
  },
  act(r, input) {
    const s = r.state;
    if (input === 'match' && !s.hit) {
      s.hit = true;
      const ok = s.symbol === s.target;
      if (!ok) s.falseHits++;
      r.judge(ok, 0, ok ? 'Match' : 'False alarm');
      score(r);
      return;
    }
    if (input !== 'left' && input !== 'right' && choice(input, 201) < 0) return;
    const t = input === 'left' ? s.tilt - 15 : input === 'right' ? s.tilt + 15 : choice(input, 201) - 100;
    s.tilt = Math.min(100, Math.max(-100, t));
  },
  alarm(r) {
    const s = r.state;
    if (r.now >= s.change) {
      closeTrial(r);
      present(r, s);
    }
    if (r.now >= s.nextWind) {
      const a = r.rng('wind', r.now);
      s.force = (a.int(2) ? 1 : -1) * (0.11 + a.int(6) * 0.02 + r.level * 0.011);
      s.nextWind = r.now + 2140 + a.int(100) * 20 - r.level * 76;
    }
    if (r.now >= s.respawn) {
      s.v = s.v * 0.993 + (s.tilt * 0.014 + s.force) * (1 + r.level * 0.083) * 0.02;
      s.x += s.v * 0.02;
      if (Math.abs(s.x) > 1) {
        s.falls++;
        s.respawn = r.now + 1000;
        s.v = 0;
        r.flash(false, 'Ball dropped');
      } else s.balanced += 20;
    } else if (s.respawn - r.now === 20) s.x = 0;
    score(r);
    r.wait(20);
  },
  end(r) {
    closeTrial(r);
    score(r);
    const s = r.state;
    r.finish(r.correct + ' matches · ' + s.falls + ' falls', {
      levelReached: r.tier,
      metrics: [
        { label: 'Balanced', value: (s.balanced / 1000).toFixed(1) + 's' },
        { label: 'Missed', value: String(s.misses) },
        { label: 'False alarms', value: String(s.falseHits) },
      ],
    });
  },
};
