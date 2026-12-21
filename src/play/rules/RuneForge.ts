import { type Rules } from '../engine.js';
import { laws } from './runeLaws.js';
import { makeLab, nextComparison, record, type Lab } from './runeEvidence.js';

export const levelCount = 3;
type Forge = {
  lab: Lab;
  current: ReturnType<typeof nextComparison>;
  phase: 'question' | 'feedback' | 'reveal';
  mistakes: number;
  gaveUp: boolean;
  streakTarget: number;
};

export const rules: Rules<Forge> = {
  chime: 440,
  dailyRounds: levelCount,
  init(r) {
    const tier = Math.min(6, r.progressive ? r.level : r.level + r.round);
    // At the expert ceiling draw without replacement from a shared shuffle.
    const pool = r.rng('laws', tier).shuffle(laws.filter((l) => l.tier === tier));
    const firstExpertRound = Math.max(0, 6 - r.level);
    const index = Math.max(0, r.round - firstExpertRound);
    const lab = makeLab(pool[index].id, r.rng('examples'));
    r.streak = 0;
    return {
      lab,
      phase: 'question',
      current: nextComparison(lab, r.rng('pair.' + r.round, 0)),
      mistakes: 0,
      gaveUp: false,
      streakTarget: 5 + Math.max(0, r.level - 6),
    };
  },
  act(r, input) {
    const s = r.state;
    if (s.phase === 'reveal') {
      if (input !== 'continue') return;
      if (r.round + 1 === levelCount) r.finish('Three rules completed across ' + r.attempts + ' comparisons.');
      else r.next();
      return;
    }
    if (s.phase === 'question' && input === 'giveup') {
      s.gaveUp = true;
      r.judge(false, 0, 'Rule forfeited');
      s.phase = 'reveal';
      return;
    }
    if (s.phase !== 'question' || (input !== 'yes' && input !== 'no')) return;
    const ok = (input === 'yes') === s.current.compatible;
    record(s.lab, s.current);
    r.judge(ok, 0, ok ? 'Correct' : 'Streak reset');
    if (!ok) s.mistakes++;
    if (r.streak === s.streakTarget) {
      const extra = s.lab.history.length - s.lab.examples - s.streakTarget;
      r.points += Math.max(90, 370 - extra * 10 - s.mistakes * 9);
    }
    s.phase = 'feedback';
    r.wait(780);
  },
  alarm(r) {
    const s = r.state;
    if (r.streak === s.streakTarget) {
      s.phase = 'reveal';
      return;
    }
    s.phase = 'question';
    s.current = nextComparison(s.lab, r.rng('pair.' + r.round, s.lab.history.length - s.lab.examples));
    r.ready();
  },
};
