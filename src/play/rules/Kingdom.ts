import { type Rules, choice } from '../engine.js';
import { generateKingdom, type Kingdom } from '../../games/speed/kingdomGeometry.js';
export const TURN_MS = 850,
  FOLD_MS = 840,
  RESULT_MS = 1050;
export type Fold = { tile: number; safe: boolean; phase: 'turning' | 'folding' | 'settled' };
type Town = { board: Kingdom; fold: Fold | null };
export function kingdomRules(reduced = false): Rules<Town> {
  return {
    duration: 45000,
    rounds: 8,
    init(r) {
      return { board: generateKingdom(r.progressive ? r.roundNumber : r.tier + r.round, r.rng().shuffle, r.level), fold: null };
    },
    act(r, input) {
      const { board, fold } = r.state,
        tile = choice(input, board.town.length);
      if (tile < 0 || fold || board.town[tile]) return;
      const safe = !board.landed[tile];
      r.judge(safe, 110 + (r.level + r.round) * 15);
      r.state.fold = { tile, safe, phase: reduced ? 'settled' : board.turn ? 'turning' : 'folding' };
      r.wait(reduced ? RESULT_MS : board.turn ? TURN_MS : FOLD_MS);
    },
    alarm(r) {
      const fold = r.state.fold!;
      if (fold.phase === 'settled') {
        r.next();
        return;
      }
      const phase = fold.phase === 'turning' ? 'folding' : 'settled';
      r.state.fold = { ...fold, phase };
      r.wait(phase === 'folding' ? FOLD_MS : RESULT_MS);
    },
    end(r) {
      r.finish(
        'You placed ' +
          r.correct +
          ' golden ' +
          (r.correct === 1 ? 'pavilion' : 'pavilions') +
          (r.untimed ? ' in ' + r.rules.rounds + ' kingdoms.' : ' in 45 seconds.'),
        {
          accuracy: r.attempts ? r.correct / r.attempts : 0,
          metrics: [
            { label: 'Pavilions placed', value: String(r.correct) },
            { label: 'Collisions', value: String(r.attempts - r.correct) },
          ],
        },
      );
    },
  };
}
export const rules = kingdomRules();
