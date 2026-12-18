import { memo, useMemo, useState } from 'react';
import { Crown, Lightbulb } from 'lucide-react';
import type { GameProps } from '../types/game';
import { Arena, usePlay } from './Arena';
import { findKing, inCheck, legalMoves, moveToUci, pieceColor, sqName, type Promo } from './rules/chessEngine';
import { maxMisses, puzzleCount, rules } from './rules/Checkmate';
import './Checkmate.css';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

export const ChessPiece = memo(function ChessPiece({ piece }: { piece: string }) {
  const isWhite = pieceColor(piece) === 'w';
  const fill = isWhite ? '#fff4dc' : '#1e253d';
  const shade = isWhite ? '#e7cfa2' : '#12172a';
  const stroke = isWhite ? '#382a3e' : '#b4c6f0';
  const t = piece.toLowerCase();

  return (
    <svg className="chess-piece" viewBox="0 0 48 48" aria-hidden="true">
      <g fill={fill} stroke={stroke} strokeWidth="2.1" strokeLinejoin="round" strokeLinecap="round">
        {t === 'p' && (
          <>
            <circle cx="24" cy="14" r="6" />
            <path d="M18 22h12l-2 10h-8z" fill={shade} />
            <path d="M13 38h22l-3-6H16z" />
            <rect x="11" y="38" width="26" height="4" rx="1.5" fill={shade} />
          </>
        )}
        {t === 'r' && (
          <>
            <path d="M13 10h5v4h3v-4h6v4h3v-4h5v8l-3 3v11H16V21l-3-3z" />
            <path d="M16 21h16v11H16z" fill={shade} />
            <path d="M12 38h24l-3-6H15z" />
            <rect x="10" y="38" width="28" height="4" rx="1.5" fill={shade} />
          </>
        )}
        {t === 'n' && (
          <>
            <path d="M15 36c0-6 5-9 6-13-2 0-4 2-6 1-2-1-2-5 1-8 2-2 5-4 8-7l3 3c4 0 8 4 8 11 0 6-2 10-4 13z" />
            <path d="M22 14c3 4 4 10 2 22h11c1-6 0-14-4-18-3-3-6-4-9-4z" fill={shade} />
            <circle cx="21" cy="16" r="1.4" fill={stroke} stroke="none" />
            <rect x="11" y="36" width="26" height="5" rx="1.5" />
          </>
        )}
        {t === 'b' && (
          <>
            <circle cx="24" cy="9" r="3" />
            <path d="M17 24c0-7 4-11 7-12 3 1 7 5 7 12 0 4-2 7-3 9h-8c-1-2-3-5-3-9z" />
            <path d="M21 17l6 6M27 17l-6 6" stroke={stroke} strokeWidth="1.8" />
            <path d="M14 38h20l-3-5H17z" fill={shade} />
            <rect x="11" y="38" width="26" height="4" rx="1.5" />
          </>
        )}
        {t === 'q' && (
          <>
            <circle cx="10" cy="15" r="2.2" />
            <circle cx="17" cy="11" r="2.2" />
            <circle cx="24" cy="9" r="2.4" />
            <circle cx="31" cy="11" r="2.2" />
            <circle cx="38" cy="15" r="2.2" />
            <path d="M11 18l5 15h16l5-15-6 6-4-10-3 9-3-9-4 10z" />
            <path d="M15 33h18l-2 5H17z" fill={shade} />
            <rect x="11" y="38" width="26" height="4" rx="1.5" />
          </>
        )}
        {t === 'k' && (
          <>
            <path d="M24 6v7M20.5 9.5h7" stroke={stroke} strokeWidth="2.4" />
            <path d="M13 21c0-5 5-7 11-7s11 2 11 7l-3 12H16z" />
            <path d="M16 22c3-2 13-2 16 0l-2 11H18z" fill={shade} />
            <path d="M14 38h20l-2-5H16z" />
            <rect x="11" y="38" width="26" height="4" rx="1.5" fill={shade} />
          </>
        )}
      </g>
    </svg>
  );
});

export function Checkmate(props: GameProps) {
  const { s, run, send } = usePlay(props, rules);
  const [selected, setSelected] = useState<number | null>(null);
  const [pendingPromo, setPendingPromo] = useState<{ from: number; to: number } | null>(null);

  const moves = useMemo(() => (s.phase === 'white' ? legalMoves(s.pos) : []), [s.pos, s.phase]);
  const selectedTargets = useMemo(() => {
    if (selected === null) return new Map<number, typeof moves>();
    const map = new Map<number, typeof moves>();
    for (const m of moves) {
      if (m.from !== selected) continue;
      const list = map.get(m.to) ?? [];
      list.push(m);
      map.set(m.to, list);
    }
    return map;
  }, [moves, selected]);

  const blackKingSq = findKing(s.pos.board, 'b');
  const blackInCheck = inCheck(s.pos, 'b');
  const whiteInCheck = inCheck(s.pos, 'w');
  const whiteKingSq = findKing(s.pos.board, 'w');

  function handleSquareClick(sq: number) {
    if (s.phase !== 'white' || pendingPromo) return;
    const ch = s.pos.board[sq];

    if (selected !== null && selectedTargets.has(sq)) {
      const matching = selectedTargets.get(sq)!;
      if (matching.length > 1 && matching[0].promo) {
        setPendingPromo({ from: selected, to: sq });
        setSelected(null);
        return;
      }
      send(moveToUci(matching[0]));
      setSelected(null);
      return;
    }

    if (ch && pieceColor(ch) === 'w') {
      setSelected((cur) => (cur === sq ? null : sq));
    } else {
      setSelected(null);
    }
  }

  return (
    <Arena
      run={run}
      theme="checkmate"
      accent="#d4b3ff"
      status={`Puzzle ${run.round + 1}/${puzzleCount} · Misses ${s.errors}/${maxMisses}`}
      prompt={
        <div className="chess-prompt">
          <strong>
            <Crown size={18} /> White to move · Mate in {s.puzzle.mateIn}
          </strong>
          <small>
            {s.puzzle.title} — {s.puzzle.motif} (Move {Math.min(s.step + 1, s.puzzle.mateIn)} of{' '}
            {s.puzzle.mateIn})
          </small>
        </div>
      }
    >
      <div className="chess-stage">
        <div className="chess-board" role="grid" aria-label="Chess puzzle board">
          {s.pos.board.map((ch, sq) => {
            const rank = Math.floor(sq / 8);
            const file = sq % 8;
            const dark = (rank + file) % 2 === 1;
            const isSelected = selected === sq;
            const isTarget = selectedTargets.has(sq);
            const isLast = s.lastMove?.[0] === sq || s.lastMove?.[1] === sq;
            const isHint = s.hintFrom === sq;
            const isCheckedKing =
              (blackInCheck && sq === blackKingSq) || (whiteInCheck && sq === whiteKingSq);

            return (
              <button
                key={sq}
                type="button"
                className={`chess-sq ${dark ? 'dark' : 'light'}${isSelected ? ' selected' : ''}${isLast ? ' last' : ''}${isHint ? ' hinted' : ''}${isCheckedKing ? ' in-check' : ''}`}
                disabled={s.phase !== 'white'}
                aria-label={`${sqName(sq)}${ch ? ' ' + ch : ''}`}
                onClick={() => handleSquareClick(sq)}
              >
                {file === 0 && <span className="coord rank">{8 - rank}</span>}
                {rank === 7 && <span className="coord file">{FILES[file]}</span>}
                {ch && <ChessPiece piece={ch} />}
                {isTarget && <span className={`target-mark${ch ? ' capture' : ''}`} />}
              </button>
            );
          })}

          {pendingPromo && (
            <div className="chess-promo" role="dialog" aria-label="Choose promotion piece">
              {(['q', 'r', 'b', 'n'] as Promo[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    send(moveToUci({ from: pendingPromo.from, to: pendingPromo.to, promo: p }));
                    setPendingPromo(null);
                  }}
                >
                  <ChessPiece piece={p.toUpperCase()} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="chess-controls">
          <button
            type="button"
            className="chess-hint-btn"
            disabled={s.phase !== 'white' || s.usedHint}
            onClick={() => send('hint')}
          >
            <Lightbulb size={15} /> {s.usedHint ? 'Hint shown' : 'Hint −35'}
          </button>
        </div>
      </div>
    </Arena>
  );
}
