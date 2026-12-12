import React, { useCallback, useRef, useState } from 'react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { pickRandom, useGameTimer } from '../../utils/gameHelpers';

type ShapeKind = 'circle' | 'triangle' | 'square' | 'diamond';
const SHAPES: ShapeKind[] = ['circle', 'triangle', 'square', 'diamond'];
const COLORS = [
  { id: 'cyan', hex: '#38bdf8' },
  { id: 'pink', hex: '#ec4899' },
  { id: 'amber', hex: '#f59e0b' },
  { id: 'emerald', hex: '#10b981' },
];

interface TileSpec {
  id: number;
  shape: ShapeKind;
  colorId: string;
  colorHex: string;
  cleared: boolean;
}

interface ActivePiece {
  shape: ShapeKind;
  colorId: string;
  colorHex: string;
  orientation: 'horizontal' | 'vertical';
}

function generateBoard(level: number): TileSpec[] {
  const count = level <= 2 ? 9 : level <= 5 ? 12 : 16;
  return Array.from({ length: count }, (_, id) => {
    const col = pickRandom(COLORS);
    return {
      id,
      shape: pickRandom(SHAPES),
      colorId: col.id,
      colorHex: col.hex,
      cleared: false,
    };
  });
}

function generateActiveForBoard(board: TileSpec[]): ActivePiece {
  const remaining = board.filter((t) => !t.cleared);
  const anchor = pickRandom(remaining);
  const orientation = Math.random() < 0.5 ? 'horizontal' : 'vertical';
  if (orientation === 'horizontal') {
    // Must match SHAPE
    const col = pickRandom(COLORS);
    return {
      shape: anchor.shape,
      colorId: col.id,
      colorHex: col.hex,
      orientation,
    };
  } else {
    // Must match COLOR
    return {
      shape: pickRandom(SHAPES),
      colorId: anchor.colorId,
      colorHex: anchor.colorHex,
      orientation,
    };
  }
}

const ShapeIcon: React.FC<{ shape: ShapeKind; color: string; size?: number }> = ({
  shape,
  color,
  size = 34,
}) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    {shape === 'circle' && <circle cx="20" cy="20" r="13" fill={color} />}
    {shape === 'square' && <rect x="7" y="7" width="26" height="26" rx="4" fill={color} />}
    {shape === 'triangle' && <polygon points="20,5 35,33 5,33" fill={color} />}
    {shape === 'diamond' && <polygon points="20,4 36,20 20,36 4,20" fill={color} />}
  </svg>
);

export const Disillusion: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const DURATION = 45;
  const [boardNum, setBoardNum] = useState(initialTier);
  const [board, setBoard] = useState<TileSpec[]>(() => generateBoard(initialTier));
  const [active, setActive] = useState<ActivePiece>(() => generateActiveForBoard(board));
  const [score, setScore] = useState(0);
  const [matches, setMatches] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState<{ text: string; kind: 'good' | 'bad' } | null>(null);

  const finishedRef = useRef(false);
  const statsRef = useRef({ score, matches, mistakes, boardNum });
  statsRef.current = { score, matches, mistakes, boardNum };

  const handleExpire = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const s = statsRef.current;
    const total = s.matches + s.mistakes;
    onFinish({
      score: s.score,
      accuracy: total > 0 ? s.matches / total : 1,
      levelReached: s.boardNum,
      mistakes: s.mistakes,
      summary: `Matched ${s.matches} tiles across ${s.boardNum} shifting-rule boards!`,
      metrics: [
        { label: 'Tiles Matched', value: `${s.matches}` },
        { label: 'Boards Cleared', value: `${s.boardNum - 1}` },
      ],
    });
  }, [onFinish]);

  const timeLeft = useGameTimer(DURATION, handleExpire, true);

  const handleTileClick = (tile: TileSpec) => {
    if (tile.cleared || finishedRef.current) return;
    const isValid =
      active.orientation === 'horizontal'
        ? tile.shape === active.shape
        : tile.colorId === active.colorId;

    if (isValid) {
      sound.correct();
      const nextBoard = board.map((t) => (t.id === tile.id ? { ...t, cleared: true } : t));
      const remaining = nextBoard.filter((t) => !t.cleared);

      if (remaining.length === 0) {
        const nextNum = boardNum + 1;
        const freshBoard = generateBoard(nextNum);
        setBoardNum(nextNum);
        setBoard(freshBoard);
        setActive(generateActiveForBoard(freshBoard));
        setScore((s) => s + 160);
        setMatches((m) => m + 1);
        setFeedback({ text: 'Board cleared! +160 bonus!', kind: 'good' });
      } else {
        setBoard(nextBoard);
        setActive(generateActiveForBoard(nextBoard));
        setScore((s) => s + 55);
        setMatches((m) => m + 1);
        setFeedback(null);
      }
    } else {
      sound.wrong();
      setMistakes((m) => m + 1);
      setFeedback({
        text:
          active.orientation === 'horizontal'
            ? 'Horizontal tiles must match SHAPE!'
            : 'Vertical tiles must match COLOR!',
        kind: 'bad',
      });
    }
  };

  const cols = board.length <= 9 ? 3 : 4;

  return (
    <div>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Time</span>
          <span className="hud-val">{timeLeft.toFixed(1)}s</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Board</span>
          <span className="hud-val">#{boardNum}</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-val" style={{ color: '#10b981' }}>
            {score}
          </span>
        </div>
      </div>

      <div className="game-stage" style={{ gap: 16 }}>
        {/* Active Tile + Orientation Rule */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            padding: '10px 18px',
            borderRadius: 6,
            background: '#0a1224',
            border: '2px solid #10b981',
          }}
        >
          <div
            style={{
              width: active.orientation === 'horizontal' ? 76 : 48,
              height: active.orientation === 'horizontal' ? 48 : 76,
              borderRadius: 4,
              background: '#162442',
              border: '2px solid rgba(255,255,255,0.35)',
              display: 'grid',
              placeItems: 'center',
              transition: 'width 0.15s, height 0.15s',
            }}
          >
            <ShapeIcon shape={active.shape} color={active.colorHex} size={30} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '0.96rem', color: '#34d399' }}>
              {active.orientation === 'horizontal' ? 'HORIZONTAL → Match SHAPE' : 'VERTICAL ↕ Match COLOR'}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Click a matching tile on the board below
            </div>
          </div>
        </div>

        {/* Board Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${cols}, 66px)`,
            gap: 8,
            padding: 14,
            borderRadius: 6,
            background: '#091124',
            border: '1px solid var(--border-strong)',
          }}
        >
          {board.map((t) => (
            <button
              key={t.id}
              onClick={() => handleTileClick(t)}
              disabled={t.cleared}
              style={{
                width: 66,
                height: 66,
                borderRadius: 4,
                background: t.cleared ? 'rgba(255,255,255,0.03)' : '#14203b',
                border: t.cleared
                  ? '1px dashed rgba(148,163,184,0.12)'
                  : '1px solid rgba(148,163,184,0.28)',
                display: 'grid',
                placeItems: 'center',
                opacity: t.cleared ? 0.2 : 1,
              }}
            >
              {!t.cleared && <ShapeIcon shape={t.shape} color={t.colorHex} />}
            </button>
          ))}
        </div>

        {feedback && <div className={`feedback-banner feedback-${feedback.kind}`}>{feedback.text}</div>}
      </div>
    </div>
  );
};
