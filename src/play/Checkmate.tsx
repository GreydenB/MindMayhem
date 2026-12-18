import { memo, useId, useMemo, useState } from 'react';
import { Chessman } from './art/Court';
import { carve, brass, porcelain } from './art/carve';
import { Lightbulb } from 'lucide-react';
import type { GameProps } from '../types/game';
import { Arena, usePlay } from './Arena';
import {
  findKing,
  inCheck,
  legalMoves,
  moveToUci,
  pieceColor,
  sqName,
  type Promo,
} from './rules/chessEngine';
import { maxMisses, puzzleCount, rules } from './rules/Checkmate';
import './Checkmate.css';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

const { sweep, gem } = carve(0.21, 0.26, 49);
export const ChessPiece = memo(function ChessPiece({ piece }: { piece: string }) {
  const white = pieceColor(piece) === 'w';
  const id = useId();
  const type = piece.toLowerCase(),
    kind = 'rbnq'.indexOf(type);
  return (
    <svg className="chess-piece" data-dark={!white} viewBox="-28 -28 56 56" aria-hidden="true">
      <defs>
        <filter id={id} colorInterpolationFilters="sRGB">
          <feColorMatrix
            values={
              white
                ? '.42 .56 .16 0 .10  .32 .51 .14 0 .07  .28 .31 .12 0 .09  0 0 0 1 0'
                : '.14 .18 .06 0 .03  .11 .13 .04 0 .04  .21 .28 .08 0 .16  0 0 0 1 0'
            }
          />
        </filter>
      </defs>
      <g filter={'url(#' + id + ')'}>
        {kind >= 0 ? (
          <Chessman kind={kind} />
        ) : (
          <g transform="scale(.55) translate(0 -46)">
            {sweep(
              [
                [65, 24, 24],
                [74, 33, 33],
                [82, 33, 33],
                [86, 29, 29],
              ],
              porcelain,
              8,
            )}
            {sweep(
              [
                [69, 29, 29],
                [74, 34, 34],
                [77, 34, 34],
              ],
              brass,
              8,
            )}
            {sweep(
              [
                [37, 17, 17],
                [53, 14, 14],
                [65, 25, 25],
                [69, 25, 25],
              ],
              porcelain,
              8,
            )}
            {sweep(
              [
                [35, 19, 19],
                [40, 23, 23],
                [44, 20, 20],
              ],
              brass,
              8,
            )}
            {type === 'k' ? (
              <>
                {sweep(
                  [
                    [15, 26, 26],
                    [23, 30, 30],
                    [38, 18, 18],
                  ],
                  porcelain,
                  8,
                )}
                {sweep(
                  [
                    [-7, 6, 6],
                    [18, 6, 6],
                  ],
                  brass,
                  4,
                )}
                {sweep(
                  [
                    [-1, 18, 6],
                    [6, 18, 6],
                  ],
                  brass,
                  4,
                )}
              </>
            ) : (
              gem([0, 23, 0], 21, 21, porcelain, 8)
            )}
          </g>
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
      prompt={`Checkmate in ${s.puzzle.mateIn}`}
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
