import React, { useCallback, useRef, useState } from 'react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { pickRandom, shuffle, useGameTimer } from '../../utils/gameHelpers';

interface SearchGlyph {
  shape: 'star' | 'circle' | 'hex' | 'diamond';
  color: string;
  innerDot: boolean;
  hollow: boolean;
}

const COLORS = ['#38bdf8', '#f59e0b', '#ec4899', '#34d399', '#a855f7'];
const SHAPES: SearchGlyph['shape'][] = ['star', 'circle', 'hex', 'diamond'];

function glyphKey(g: SearchGlyph): string {
  return `${g.shape}|${g.color}|${g.innerDot}|${g.hollow}`;
}

function generateSearchBoard(level: number): { items: SearchGlyph[]; uniqueIdx: number } {
  const numPairs = Math.min(12, 4 + Math.floor(level * 1.2));
  const pool: SearchGlyph[] = [];
  const usedKeys = new Set<string>();

  const makeOne = (): SearchGlyph => ({
    shape: pickRandom(SHAPES),
    color: pickRandom(COLORS),
    innerDot: Math.random() < 0.5,
    hollow: Math.random() < 0.45,
  });

  while (pool.length < numPairs + 1) {
    const g = makeOne();
    const k = glyphKey(g);
    if (!usedKeys.has(k)) {
      usedKeys.add(k);
      pool.push(g);
    }
  }

  const unique = pool[0];
  const paired = pool.slice(1);
  const all = shuffle([
    { glyph: unique, isUnique: true },
    ...paired.flatMap((g) => [
      { glyph: g, isUnique: false },
      { glyph: g, isUnique: false },
    ]),
  ]);

  return {
    items: all.map((x) => x.glyph),
    uniqueIdx: all.findIndex((x) => x.isUnique),
  };
}

const GlyphSvg: React.FC<{ g: SearchGlyph }> = ({ g }) => {
  const fill = g.hollow ? 'transparent' : g.color;
  return (
    <svg width="42" height="42" viewBox="0 0 48 48">
      {g.shape === 'circle' && (
        <circle cx="24" cy="24" r="16" fill={fill} stroke={g.color} strokeWidth="3.5" />
      )}
      {g.shape === 'diamond' && (
        <polygon points="24,6 42,24 24,42 6,24" fill={fill} stroke={g.color} strokeWidth="3.5" />
      )}
      {g.shape === 'hex' && (
        <polygon
          points="24,6 40,15 40,33 24,42 8,33 8,15"
          fill={fill}
          stroke={g.color}
          strokeWidth="3.5"
        />
      )}
      {g.shape === 'star' && (
        <polygon
          points="24,5 29,17 42,18 32,27 35,40 24,33 13,40 16,27 6,18 19,17"
          fill={fill}
          stroke={g.color}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      )}
      {g.innerDot && <circle cx="24" cy="24" r="4.5" fill={g.hollow ? g.color : '#0b1020'} />}
    </svg>
  );
};

export const StarSearch: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const DURATION = 45;
  const [level, setLevel] = useState(initialTier);
  const [board, setBoard] = useState(() => generateSearchBoard(initialTier));
  const [score, setScore] = useState(0);
  const [found, setFound] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [wrongIdx, setWrongIdx] = useState<number | null>(null);

  const timesRef = useRef<number[]>([]);
  const shownAtRef = useRef<number>(performance.now());
  const finishedRef = useRef(false);
  const statsRef = useRef({ score, found, wrong, level });
  statsRef.current = { score, found, wrong, level };

  const handleExpire = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const s = statsRef.current;
    const total = s.found + s.wrong;
    const avgMs =
      timesRef.current.length > 0
        ? timesRef.current.reduce((a, b) => a + b, 0) / timesRef.current.length
        : undefined;
    onFinish({
      score: s.score,
      accuracy: total > 0 ? s.found / total : 1,
      levelReached: s.level,
      avgResponseMs: avgMs,
      mistakes: s.wrong,
      summary: `Spotted ${s.found} unique odd-one-out symbols up to ${board.items.length}-item boards!`,
      metrics: [
        { label: 'Unique Found', value: `${s.found}` },
        { label: 'False Taps', value: `${s.wrong}` },
      ],
    });
  }, [onFinish, board.items.length]);

  const timeLeft = useGameTimer(DURATION, handleExpire, true);

  const handlePick = (idx: number) => {
    if (finishedRef.current) return;
    if (idx === board.uniqueIdx) {
      sound.correct();
      const rt = performance.now() - shownAtRef.current;
      timesRef.current.push(rt);

      const nextLvl = level + 1;
      const pts = 95 + level * 15;
      setScore((s) => s + pts);
      setFound((f) => f + 1);
      setLevel(nextLvl);
      setWrongIdx(null);
      setBoard(generateSearchBoard(nextLvl));
      shownAtRef.current = performance.now();
    } else {
      sound.wrong();
      setWrong((w) => w + 1);
      setWrongIdx(idx);
    }
  };

  const cols = board.items.length <= 9 ? 3 : board.items.length <= 16 ? 4 : 5;

  return (
    <div>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Time</span>
          <span className="hud-val">{timeLeft.toFixed(1)}s</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Board</span>
          <span className="hud-val">{board.items.length} items</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Found</span>
          <span className="hud-val">{found}</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-val" style={{ color: '#f59e0b' }}>
            {score}
          </span>
        </div>
      </div>

      <div className="game-stage" style={{ gap: 16 }}>
        <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Find and click the <strong style={{ color: '#fde047' }}>SINGLE unique symbol</strong>{' '}
          that does not have a matching twin!
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${cols}, 58px)`,
            gap: 8,
            padding: 14,
            background: '#091124',
            borderRadius: 6,
            border: '2px solid rgba(245,158,11,0.28)',
          }}
        >
          {board.items.map((g, idx) => (
            <button
              key={idx}
              onClick={() => handlePick(idx)}
              style={{
                width: 58,
                height: 58,
                borderRadius: 4,
                background: wrongIdx === idx ? 'rgba(239,68,68,0.2)' : '#13203d',
                border:
                  wrongIdx === idx
                    ? '2px solid #ef4444'
                    : '1px solid rgba(148,163,184,0.2)',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <GlyphSvg g={g} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
