export type Color = 'w' | 'b';
export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export type Promo = 'q' | 'r' | 'b' | 'n';

export interface Position {
  board: (string | null)[]; // length 64; index = (7 - rankFromBottom) * 8 + file; 0 = a8, 63 = h1
  turn: Color;
  castling: string; // 'KQkq' or '-'
  ep: number; // en-passant target square 0..63 or -1
}

export interface ChessMove {
  from: number;
  to: number;
  promo?: Promo;
}

export function sqName(sq: number): string {
  const file = sq & 7;
  const rank = 8 - (sq >> 3);
  return String.fromCharCode(97 + file) + rank;
}

export function nameToSq(s: string): number {
  const file = s.charCodeAt(0) - 97;
  const rank = 8 - Number(s[1]);
  return rank * 8 + file;
}

export function moveToUci(m: ChessMove): string {
  return sqName(m.from) + sqName(m.to) + (m.promo ?? '');
}

export function pieceColor(ch: string): Color {
  return ch <= 'Z' ? 'w' : 'b';
}

export function parseFen(fen: string): Position {
  const [rows, turn = 'w', castling = '-', epStr = '-'] = fen.trim().split(/\s+/);
  const board: (string | null)[] = new Array(64).fill(null);
  const ranks = rows.split('/');
  for (let r = 0; r < 8; r++) {
    let f = 0;
    for (const ch of ranks[r]) {
      if (ch >= '1' && ch <= '8') {
        f += Number(ch);
      } else {
        board[r * 8 + f] = ch;
        f++;
      }
    }
  }
  return {
    board,
    turn: turn === 'b' ? 'b' : 'w',
    castling: castling === '-' ? '' : castling,
    ep: epStr === '-' ? -1 : nameToSq(epStr),
  };
}

export function findKing(board: (string | null)[], side: Color): number {
  const target = side === 'w' ? 'K' : 'k';
  return board.indexOf(target);
}

const KNIGHT_DELTAS = [
  [-2, -1],
  [-2, 1],
  [-1, -2],
  [-1, 2],
  [1, -2],
  [1, 2],
  [2, -1],
  [2, 1],
];
const KING_DELTAS = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1],
];
const BISHOP_DIRS = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
];
const ROOK_DIRS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

export function isSquareAttacked(board: (string | null)[], sq: number, by: Color): boolean {
  const r = sq >> 3;
  const f = sq & 7;
  // Pawns attacking sq: if `by === 'w'`, white pawn must sit below sq (at r + 1)
  const pr = by === 'w' ? r + 1 : r - 1;
  if (pr >= 0 && pr < 8) {
    const pawn = by === 'w' ? 'P' : 'p';
    if (f > 0 && board[pr * 8 + (f - 1)] === pawn) return true;
    if (f < 7 && board[pr * 8 + (f + 1)] === pawn) return true;
  }
  const knight = by === 'w' ? 'N' : 'n';
  for (const [dr, df] of KNIGHT_DELTAS) {
    const nr = r + dr;
    const nf = f + df;
    if (nr >= 0 && nr < 8 && nf >= 0 && nf < 8 && board[nr * 8 + nf] === knight) return true;
  }
  const king = by === 'w' ? 'K' : 'k';
  for (const [dr, df] of KING_DELTAS) {
    const nr = r + dr;
    const nf = f + df;
    if (nr >= 0 && nr < 8 && nf >= 0 && nf < 8 && board[nr * 8 + nf] === king) return true;
  }
  const bishop = by === 'w' ? 'B' : 'b';
  const queen = by === 'w' ? 'Q' : 'q';
  for (const [dr, df] of BISHOP_DIRS) {
    let nr = r + dr;
    let nf = f + df;
    while (nr >= 0 && nr < 8 && nf >= 0 && nf < 8) {
      const ch = board[nr * 8 + nf];
      if (ch) {
        if (ch === bishop || ch === queen) return true;
        break;
      }
      nr += dr;
      nf += df;
    }
  }
  const rook = by === 'w' ? 'R' : 'r';
  for (const [dr, df] of ROOK_DIRS) {
    let nr = r + dr;
    let nf = f + df;
    while (nr >= 0 && nr < 8 && nf >= 0 && nf < 8) {
      const ch = board[nr * 8 + nf];
      if (ch) {
        if (ch === rook || ch === queen) return true;
        break;
      }
      nr += dr;
      nf += df;
    }
  }
  return false;
}

export function inCheck(pos: Position, side: Color = pos.turn): boolean {
  const k = findKing(pos.board, side);
  return k >= 0 && isSquareAttacked(pos.board, k, side === 'w' ? 'b' : 'w');
}

export function applyMove(pos: Position, move: ChessMove): Position {
  const board = pos.board.slice();
  const piece = board[move.from]!;
  const color = pieceColor(piece);
  const lower = piece.toLowerCase();
  const fromR = move.from >> 3;
  const fromF = move.from & 7;
  const toR = move.to >> 3;
  const toF = move.to & 7;

  let nextEp = -1;
  let nextCastling = pos.castling;

  // En passant capture
  if (lower === 'p' && move.to === pos.ep && !board[move.to]) {
    const capSq = fromR * 8 + toF;
    board[capSq] = null;
  }

  // Double pawn push
  if (lower === 'p' && Math.abs(toR - fromR) === 2) {
    nextEp = ((fromR + toR) >> 1) * 8 + fromF;
  }

  // Castling rook move
  if (lower === 'k' && Math.abs(toF - fromF) === 2) {
    if (toF === 6) {
      board[fromR * 8 + 5] = board[fromR * 8 + 7];
      board[fromR * 8 + 7] = null;
    } else if (toF === 2) {
      board[fromR * 8 + 3] = board[fromR * 8 + 0];
      board[fromR * 8 + 0] = null;
    }
  }

  // Update castling rights
  if (nextCastling) {
    if (lower === 'k') {
      nextCastling = nextCastling.replace(color === 'w' ? /[KQ]/g : /[kq]/g, '');
    }
    if (move.from === 63 || move.to === 63) nextCastling = nextCastling.replace('K', '');
    if (move.from === 56 || move.to === 56) nextCastling = nextCastling.replace('Q', '');
    if (move.from === 7 || move.to === 7) nextCastling = nextCastling.replace('k', '');
    if (move.from === 0 || move.to === 0) nextCastling = nextCastling.replace('q', '');
  }

  board[move.from] = null;
  if (move.promo) {
    board[move.to] = color === 'w' ? move.promo.toUpperCase() : move.promo;
  } else {
    board[move.to] = piece;
  }

  return {
    board,
    turn: color === 'w' ? 'b' : 'w',
    castling: nextCastling,
    ep: nextEp,
  };
}

function pseudoMoves(pos: Position): ChessMove[] {
  const moves: ChessMove[] = [];
  const side = pos.turn;
  const opp: Color = side === 'w' ? 'b' : 'w';
  const board = pos.board;

  for (let sq = 0; sq < 64; sq++) {
    const ch = board[sq];
    if (!ch || pieceColor(ch) !== side) continue;
    const r = sq >> 3;
    const f = sq & 7;
    const t = ch.toLowerCase();

    if (t === 'p') {
      const dir = side === 'w' ? -1 : 1;
      const startRank = side === 'w' ? 6 : 1;
      const promoRank = side === 'w' ? 0 : 7;
      const nr = r + dir;
      if (nr >= 0 && nr < 8) {
        const fwd = nr * 8 + f;
        if (!board[fwd]) {
          if (nr === promoRank) {
            for (const promo of ['q', 'r', 'b', 'n'] as Promo[]) moves.push({ from: sq, to: fwd, promo });
          } else {
            moves.push({ from: sq, to: fwd });
            if (r === startRank) {
              const fwd2 = (r + dir * 2) * 8 + f;
              if (!board[fwd2]) moves.push({ from: sq, to: fwd2 });
            }
          }
        }
        for (const df of [-1, 1]) {
          const nf = f + df;
          if (nf < 0 || nf > 7) continue;
          const cap = nr * 8 + nf;
          const target = board[cap];
          if ((target && pieceColor(target) === opp) || cap === pos.ep) {
            if (nr === promoRank) {
              for (const promo of ['q', 'r', 'b', 'n'] as Promo[]) moves.push({ from: sq, to: cap, promo });
            } else {
              moves.push({ from: sq, to: cap });
            }
          }
        }
      }
    } else if (t === 'n') {
      for (const [dr, df] of KNIGHT_DELTAS) {
        const nr = r + dr;
        const nf = f + df;
        if (nr < 0 || nr > 7 || nf < 0 || nf > 7) continue;
        const to = nr * 8 + nf;
        if (!board[to] || pieceColor(board[to]!) === opp) moves.push({ from: sq, to });
      }
    } else if (t === 'k') {
      for (const [dr, df] of KING_DELTAS) {
        const nr = r + dr;
        const nf = f + df;
        if (nr < 0 || nr > 7 || nf < 0 || nf > 7) continue;
        const to = nr * 8 + nf;
        if (!board[to] || pieceColor(board[to]!) === opp) moves.push({ from: sq, to });
      }
      // Castling
      if (side === 'w' && sq === 60 && !isSquareAttacked(board, 60, 'b')) {
        if (
          pos.castling.includes('K') &&
          !board[61] &&
          !board[62] &&
          board[63] === 'R' &&
          !isSquareAttacked(board, 61, 'b') &&
          !isSquareAttacked(board, 62, 'b')
        ) {
          moves.push({ from: 60, to: 62 });
        }
        if (
          pos.castling.includes('Q') &&
          !board[59] &&
          !board[58] &&
          !board[57] &&
          board[56] === 'R' &&
          !isSquareAttacked(board, 59, 'b') &&
          !isSquareAttacked(board, 58, 'b')
        ) {
          moves.push({ from: 60, to: 58 });
        }
      } else if (side === 'b' && sq === 4 && !isSquareAttacked(board, 4, 'w')) {
        if (
          pos.castling.includes('k') &&
          !board[5] &&
          !board[6] &&
          board[7] === 'r' &&
          !isSquareAttacked(board, 5, 'w') &&
          !isSquareAttacked(board, 6, 'w')
        ) {
          moves.push({ from: 4, to: 6 });
        }
        if (
          pos.castling.includes('q') &&
          !board[3] &&
          !board[2] &&
          !board[1] &&
          board[0] === 'r' &&
          !isSquareAttacked(board, 3, 'w') &&
          !isSquareAttacked(board, 2, 'w')
        ) {
          moves.push({ from: 4, to: 2 });
        }
      }
    } else {
      const dirs = t === 'b' ? BISHOP_DIRS : t === 'r' ? ROOK_DIRS : [...BISHOP_DIRS, ...ROOK_DIRS];
      for (const [dr, df] of dirs) {
        let nr = r + dr;
        let nf = f + df;
        while (nr >= 0 && nr < 8 && nf >= 0 && nf < 8) {
          const to = nr * 8 + nf;
          const hit = board[to];
          if (!hit) {
            moves.push({ from: sq, to });
          } else {
            if (pieceColor(hit) === opp) moves.push({ from: sq, to });
            break;
          }
          nr += dr;
          nf += df;
        }
      }
    }
  }
  return moves;
}

export function legalMoves(pos: Position): ChessMove[] {
  const side = pos.turn;
  return pseudoMoves(pos).filter((m) => {
    const next = applyMove(pos, m);
    return !inCheck(next, side);
  });
}

export function isCheckmate(pos: Position): boolean {
  return inCheck(pos, pos.turn) && legalMoves(pos).length === 0;
}

export function isStalemate(pos: Position): boolean {
  return !inCheck(pos, pos.turn) && legalMoves(pos).length === 0;
}

/**
 * Checks if `pos` (White to move) has a forced mate in `<= maxWhiteMoves`.
 * Returns the list of winning White UCI moves (sorted so fastest mates come first when possible).
 */
export function canForceMateIn(pos: Position, whiteMovesLeft: number): boolean {
  if (whiteMovesLeft <= 0) return false;
  const moves = legalMoves(pos);
  // Prioritize checks & captures for dramatic speed-up
  const ordered = moves
    .map((m) => {
      const next = applyMove(pos, m);
      return { m, next, check: inCheck(next, 'b') };
    })
    .sort((a, b) => Number(b.check) - Number(a.check));

  for (const { next } of ordered) {
    if (isCheckmate(next)) return true;
    if (whiteMovesLeft === 1) continue;
    const replies = legalMoves(next);
    if (replies.length === 0) continue; // stalemate is NOT a mate!
    let allLost = true;
    for (const r of replies) {
      if (!canForceMateIn(applyMove(next, r), whiteMovesLeft - 1)) {
        allLost = false;
        break;
      }
    }
    if (allLost) return true;
  }
  return false;
}

export function findWinningMoves(pos: Position, whiteMovesLeft: number): string[] {
  const out: string[] = [];
  for (const m of legalMoves(pos)) {
    const next = applyMove(pos, m);
    if (isCheckmate(next)) {
      out.push(moveToUci(m));
      continue;
    }
    if (whiteMovesLeft <= 1) continue;
    const replies = legalMoves(next);
    if (replies.length === 0) continue;
    if (replies.every((r) => canForceMateIn(applyMove(next, r), whiteMovesLeft - 1))) {
      out.push(moveToUci(m));
    }
  }
  return out;
}

/**
 * Picks Black's longest-delaying defense among `replies` (prefers delaying checkmate longest,
 * or non-blundering replies when multiple defenses lose in the same ply count).
 */
export function pickBestDefense(posAfterWhite: Position, whiteMovesLeftAfter: number): ChessMove | null {
  const replies = legalMoves(posAfterWhite);
  if (replies.length === 0) return null;
  let best = replies[0];
  let bestScore = -1;
  for (const r of replies) {
    const next = applyMove(posAfterWhite, r);
    // Estimate delay: if it forces >=2 moves instead of 1 move, strongly prefer it
    let delay = 0;
    if (!canForceMateIn(next, 1)) {
      delay += 100;
      if (whiteMovesLeftAfter >= 2 && !canForceMateIn(next, 2)) delay += 100;
    }
    // Tie-break slightly toward captures or moves away from immediate check
    if (posAfterWhite.board[r.to]) delay += 5;
    if (delay > bestScore) {
      bestScore = delay;
      best = r;
    }
  }
  return best;
}
