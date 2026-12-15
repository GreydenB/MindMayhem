import { Sprite } from '../../components/Sprite';
import React, { useCallback, useRef, useState } from 'react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { randInt, shuffle, useGameTimer } from '../../utils/gameHelpers';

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

  // Allocate in folded coordinates. Left and right items must never
  // overlap one another, and the last free slot is reserved for the camera.
  const slots = shuffle(Array.from({length:totalSlots}, (_,i) => i));
  const count = Math.min(totalSlots - 1, numLeft + numRight);
  for (let i = 0; i < count; i++) {
    const r = Math.floor(slots[i] / halfCols);
    const c = slots[i] % halfCols;
    blockedRight.add(`${r},${c}`);
    if (i < numLeft) {
      leftItems.push({r, c:halfCols - 1 - c, itemId:ITEMS[i % ITEMS.length]});
    } else {
      rightItems.push({r, c, itemId:ITEMS[(i + 3) % ITEMS.length]});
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
  const [fold, setFold] = useState<{ r: number; c: number; safe: boolean } | null>(null);
  const delay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 300 : 1000;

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

  const timeLeft = useGameTimer(DURATION, handleExpire, !fold);

  React.useEffect(() => {
    if (!fold) return;
    const id = window.setTimeout(() => {
      if (fold.safe) {
        setLevel(level + 1);
        setPuzzle(generateSuitcase(level + 1));
      }
      setFold(null);
      shownAtRef.current = performance.now();
    }, delay);
    return () => clearTimeout(id);
  }, [fold, level, delay]);

  const handleRightClick = (r: number, c: number) => {
    if (finishedRef.current || fold) return;
    const occupiedRight = puzzle.rightItems.some((it) => it.r === r && it.c === c);
    if (occupiedRight) return;

    const rt = performance.now() - shownAtRef.current;
    timesRef.current.push(rt);

    const safe = !puzzle.blockedRight.has(`${r},${c}`);
    setFold({r,c,safe});
    if (safe) {
      sound.correct();
      setScore((s) => s + 110 + level * 15);
      setCorrect((x) => x + 1);
    } else {
      sound.wrong();
      setWrong((x) => x + 1);
    }
  };

  const renderHalf = (left: boolean) => {
    const items = left ? puzzle.leftItems : puzzle.rightItems;
    return (
      <div className={left ? 'case-half lid' : 'case-half base'}>
        <div className="lining" style={{gridTemplateColumns: `repeat(${puzzle.halfCols}, 1fr)`}}>
          {Array.from({length:puzzle.rows*puzzle.halfCols}, (_,i) => {
            const r = Math.floor(i / puzzle.halfCols), c = i % puzzle.halfCols;
            const item = items.find(it => it.r === r && it.c === c);
            const target = fold?.r === r && fold.c === (left ? puzzle.halfCols - 1 - c : c);
            if (item || left) return (
              <div key={i} className={target && !fold?.safe ? 'clash' : ''}>
                {item && <Sprite name={'pack/' + item.itemId} size="84%" alt={item.itemId}/>}
              </div>
            );
            return (
              <button key={i} disabled={!!fold} onClick={() => handleRightClick(r,c)}
                className={target ? (fold?.safe ? 'fits' : 'clash') : ''}
                aria-label={`Pack camera in row ${r+1}, column ${c+1}`}>
                {target ? <Sprite name="pack/camera" size="85%" /> : <span>+</span>}
              </button>
            );
          })}
        </div>
        {left && <div className="case-back"><span>✦</span></div>}
      </div>
    );
  };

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

      <div className="game-stage packing-stage">
        <div className="cue" role="status">
          <Sprite name="pack/camera" size={36}/>
          {fold ? (fold.safe ? 'Perfect fit!' : 'Those items overlap. Try again.') : 'Where will the camera fit when the case closes?'}
        </div>
        <div className="suitcase" data-fold={fold && (fold.safe ? 'close' : 'bump')}>
          <div className="case-handle"/>
          {renderHalf(false)}
          {renderHalf(true)}
        </div>
        <div className="case-key">Lid <span>⟶</span> Pack on the right</div>
      </div>
    </div>
  );
};
