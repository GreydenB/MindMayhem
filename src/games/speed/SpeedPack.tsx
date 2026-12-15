import { Sprite } from '../../components/Sprite';
import React, { useCallback, useRef, useState } from 'react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { randInt, useGameTimer } from '../../utils/gameHelpers';

interface SuitcasePuzzle {
  rows: number;
  halfCols: number; // each half has halfCols columns; total cols = halfCols * 2
  leftItems: Array<{ r: number; c: number; itemId: string }>;
  rightItems: Array<{ r: number; c: number; itemId: string }>;
  blockedRight: Set<string>;
}

const ITEMS = ['sneaker', 'shirt', 'lotion', 'headphones', 'sunglasses', 'socks'];

function generateSuitcase(level: number): SuitcasePuzzle {
  const rows = level <= 3 ? 3 : 4;
  const halfCols = level <= 5 ? 3 : 4;

  const leftItems: Array<{ r: number; c: number; itemId: string }> = [];
  const rightItems: Array<{ r: number; c: number; itemId: string }> = [];
  const blockedRight = new Set<string>();

  const totalSlots = rows * halfCols;
  const numLeft = Math.min(totalSlots - 1, randInt(2 + Math.floor(level / 2), totalSlots - 1));
  const numRight = Math.min(totalSlots - 2, randInt(1, Math.max(1, Math.floor(level / 2))));

  const usedLeft = new Set<string>();
  while (leftItems.length < numLeft) {
    const r = randInt(0, rows - 1);
    const c = randInt(0, halfCols - 1);
    const k = `${r},${c}`;
    if (!usedLeft.has(k)) {
      usedLeft.add(k);
      leftItems.push({ r, c, itemId: ITEMS[leftItems.length % ITEMS.length] });
      // When folded across center seam, left column c lands on right column (halfCols - 1 - c)
      const mirrorC = halfCols - 1 - c;
      blockedRight.add(`${r},${mirrorC}`);
    }
  }

  const usedRight = new Set<string>();
  let guard = 0;
  while (rightItems.length < numRight && guard < 40) {
    guard++;
    const r = randInt(0, rows - 1);
    const c = randInt(0, halfCols - 1);
    const k = `${r},${c}`;
    if (!usedRight.has(k) && blockedRight.size < totalSlots - 1) {
      usedRight.add(k);
      rightItems.push({ r, c, itemId: ITEMS[(rightItems.length + 3) % ITEMS.length] });
      blockedRight.add(k);
    }
  }

  // Ensure at least 1 safe slot exists
  if (blockedRight.size >= totalSlots) {
    const first = leftItems.pop();
    if (first) {
      const mirrorC = halfCols - 1 - first.c;
      if (!usedRight.has(`${first.r},${mirrorC}`)) {
        blockedRight.delete(`${first.r},${mirrorC}`);
      }
    }
  }

  return { rows, halfCols, leftItems, rightItems, blockedRight };
}

export const SpeedPack: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const DURATION = 45;
  const [level, setLevel] = useState(initialTier);
  const [puzzle, setPuzzle] = useState<SuitcasePuzzle>(() => generateSuitcase(initialTier));
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [feedback, setFeedback] = useState<{ text: string; kind: 'good' | 'bad' } | null>(null);

  const timesRef = useRef<number[]>([]);
  const shownAtRef = useRef<number>(performance.now());
  const finishedRef = useRef(false);
  const statsRef = useRef({ score, correct, wrong, level });
  statsRef.current = { score, correct, wrong, level };

  const handleExpire = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const s = statsRef.current;
    const total = s.correct + s.wrong;
    const avgMs =
      timesRef.current.length > 0
        ? timesRef.current.reduce((a, b) => a + b, 0) / timesRef.current.length
        : undefined;
    onFinish({
      score: s.score,
      accuracy: total > 0 ? s.correct / total : 1,
      levelReached: s.level,
      avgResponseMs: avgMs,
      mistakes: s.wrong,
      summary: `Packed ${s.correct} cameras cleanly without suitcase collisions!`,
      metrics: [
        { label: 'Packed Cleanly', value: `${s.correct}` },
        { label: 'Collisions', value: `${s.wrong}` },
      ],
    });
  }, [onFinish]);

  const timeLeft = useGameTimer(DURATION, handleExpire, true);

  const handleRightClick = (r: number, c: number) => {
    if (finishedRef.current) return;
    const occupiedRight = puzzle.rightItems.some((it) => it.r === r && it.c === c);
    if (occupiedRight) return;

    const rt = performance.now() - shownAtRef.current;
    timesRef.current.push(rt);

    if (!puzzle.blockedRight.has(`${r},${c}`)) {
      sound.correct();
      const nextLvl = level + 1;
      setScore((s) => s + 110 + level * 15);
      setCorrect((x) => x + 1);
      setLevel(nextLvl);
      setFeedback({ text: 'Clean fold! No overlap.', kind: 'good' });
      setPuzzle(generateSuitcase(nextLvl));
      shownAtRef.current = performance.now();
    } else {
      sound.wrong();
      setWrong((x) => x + 1);
      setFeedback({ text: 'Overlap! That slot collides with the left side when folded.', kind: 'bad' });
    }
  };

  const cell = `min(56px, (100vw - 120px) / ${2 * puzzle.halfCols})`;

  return (
    <div>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Time</span>
          <span className="hud-val">{timeLeft.toFixed(1)}s</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Suitcase</span>
          <span className="hud-val">#{level}</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-val" style={{ color: '#06b6d4' }}>
            {score}
          </span>
        </div>
      </div>

      <div className="game-stage" style={{ gap: 18 }}>
        <div style={{ textAlign: 'center', fontSize: '0.92rem' }}>
          Click an open slot on the <strong>RIGHT</strong> half to pack the{' '}
          <strong style={{ color: '#38bdf8' }}><Sprite name="pack/camera" size={28} /> camera</strong> so nothing overlaps when the
          suitcase folds shut!
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'stretch',
            gap: 6,
            padding: 8,
            background: '#0b1428',
            borderRadius: 6,
            border: '2px solid rgba(56,189,248,0.28)',
          }}
        >
          {/* Left Half */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${puzzle.halfCols}, ${cell})`,
              gridTemplateRows: `repeat(${puzzle.rows}, ${cell})`,
              gap: 5,
            }}
          >
            {Array.from({ length: puzzle.rows }).map((_, r) =>
              Array.from({ length: puzzle.halfCols }).map((__, c) => {
                const item = puzzle.leftItems.find((it) => it.r === r && it.c === c);
                return (
                  <div
                    key={`L-${r}-${c}`}
                    style={{
                      width: cell,
                      height: cell,
                      padding: 0,
                      opacity: 1,
                      borderRadius: 8,
                      background: item ? 'rgba(99,102,241,0.22)' : 'rgba(255,255,255,0.04)',
                      border: item
                        ? '1px solid rgba(129,140,248,0.5)'
                        : '1px solid rgba(148,163,184,0.14)',
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: '1.45rem',
                    }}
                  >
                    {item ? <Sprite name={'pack/' + item.itemId} size="85%" alt={item.itemId} /> : ''}
                  </div>
                );
              })
            )}
          </div>

          {/* Center Fold Seam */}
          <div
            style={{
              width: 4,
              borderLeft: '3px dashed #f59e0b',
              margin: '0 2px',
              position: 'relative',
            }}
          />

          {/* Right Half (Interactive target) */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${puzzle.halfCols}, ${cell})`,
              gridTemplateRows: `repeat(${puzzle.rows}, ${cell})`,
              gap: 5,
            }}
          >
            {Array.from({ length: puzzle.rows }).map((_, r) =>
              Array.from({ length: puzzle.halfCols }).map((__, c) => {
                const item = puzzle.rightItems.find((it) => it.r === r && it.c === c);
                return (
                  <button
                    key={`R-${r}-${c}`}
                    onClick={() => handleRightClick(r, c)}
                    disabled={!!item}
                    style={{
                      width: cell,
                      height: cell,
                      padding: 0,
                      opacity: 1,
                      borderRadius: 8,
                      background: item ? 'rgba(99,102,241,0.22)' : 'rgba(6,182,212,0.1)',
                      border: item
                        ? '1px solid rgba(129,140,248,0.5)'
                        : '1px dashed rgba(6,182,212,0.55)',
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: '1.45rem',
                    }}
                  >
                    {item ? <Sprite name={'pack/' + item.itemId} size="85%" alt={item.itemId} /> : '·'}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {feedback && <div className={`feedback-banner feedback-${feedback.kind}`}>{feedback.text}</div>}
      </div>
    </div>
  );
};
