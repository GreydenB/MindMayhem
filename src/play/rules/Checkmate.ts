import { type Rules } from '../engine.js';
import {
  applyMove,
  canForceMateIn,
  findWinningMoves,
  inCheck,
  isCheckmate,
  legalMoves,
  moveToUci,
  parseFen,
  pickBestDefense,
  type Position,
} from './chessEngine.js';
import { PUZZLES, type ChessPuzzle } from './chessPuzzles.js';

export const puzzleCount = 4;

type BoardState = {
  puzzle: ChessPuzzle;
  pos: Position;
  step: number;
  errors: number;
  maxMisses: number;
  usedHint: boolean;
  hintFrom: number;
  phase: 'white' | 'black' | 'done';
  lastMove: [number, number] | null;
};

function selectPuzzle(r: { round: number; level: number; rng: (k?: string, i?: number) => ReturnType<typeof import('../engine.js').random> }): ChessPuzzle {
  const depth = r.level <= 2 ? 1 : r.level <= 5 ? 2 : r.level <= 8 ? 3 : 4;
  const deck = r.rng('m' + depth, 0).shuffle(PUZZLES.filter(p => p.mateIn === depth));
  return deck[r.round % deck.length];
}

function isWinningChoice(s: BoardState, uci: string, next: Position): boolean {
  if (isCheckmate(next)) return true;
  const remainingAfter = s.puzzle.mateIn - (s.step + 1);
  if (remainingAfter <= 0) return false;
  if (s.step === 0 && s.puzzle.mateIn >= 3) {
    return s.puzzle.firstMoves.includes(uci);
  }
  const replies = legalMoves(next);
  if (replies.length === 0) return false;
  return replies.every((reply) => canForceMateIn(applyMove(next, reply), remainingAfter));
}

export const rules: Rules<BoardState> = {
  chime: 587,
  init(r) {
    const puzzle = selectPuzzle(r);
    return {
      puzzle,
      pos: parseFen(puzzle.fen),
      step: 0,
      errors: 0,
      // Remove one retry across the four puzzles with each promotion.
      maxMisses: 4 - Math.floor((r.level - 1 + r.round) / puzzleCount),
      usedHint: false,
      hintFrom: -1,
      phase: 'white',
      lastMove: null,
    };
  },
  act(r, input) {
    const s = r.state;
    if (s.phase !== 'white') return;

    if (input === 'hint') {
      if (s.usedHint) return;
      const wins = s.step === 0 ? s.puzzle.firstMoves : findWinningMoves(s.pos, s.puzzle.mateIn - s.step);
      if (wins.length > 0) {
        const move = legalMoves(s.pos).find((m) => moveToUci(m) === wins[0]);
        if (move) s.hintFrom = move.from;
      }
      s.usedHint = true;
      r.flash(true, 'Highlighted the key piece');
      return;
    }

    const move = legalMoves(s.pos).find((m) => moveToUci(m) === input);
    if (!move) return;

    const next = applyMove(s.pos, move);
    const winning = isWinningChoice(s, input, next);
    if (!winning) {
      s.errors++;
      r.judge(
        false,
        0,
        s.errors >= s.maxMisses ? 'No attempts left · next puzzle' : 'Not forced mate',
      );
      if (s.errors >= s.maxMisses) {
        s.phase = 'done';
        r.wait(1050);
      }
      return;
    }

    s.pos = next;
    s.lastMove = [move.from, move.to];
    s.hintFrom = -1;
    s.step++;

    if (isCheckmate(next)) {
      const base = [0, 190, 215, 255, 275][s.puzzle.mateIn];
      const pts = Math.max(70, base + r.round * 20 - s.errors * 35 - (s.usedHint ? 35 : 0));
      r.judge(true, pts, 'Checkmate!');
      s.phase = 'done';
      r.wait(1100);
      return;
    }

    r.flash(true, inCheck(next, 'b') ? 'Check!' : 'Strong move');
    s.phase = 'black';
    r.wait(420);
  },
  alarm(r) {
    const s = r.state;
    if (s.phase === 'done') {
      if (r.round + 1 === puzzleCount) {
        r.finish(`${r.correct} of ${puzzleCount} checkmates solved.`);
      } else {
        r.next();
      }
      return;
    }
    if (s.phase === 'black') {
      const defense = pickBestDefense(s.pos, s.puzzle.mateIn - s.step);
      if (!defense) {
        s.phase = 'done';
        r.wait(800);
        return;
      }
      s.pos = applyMove(s.pos, defense);
      s.lastMove = [defense.from, defense.to];
      s.phase = 'white';
      r.ready();
    }
  },
};
