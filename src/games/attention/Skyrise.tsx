import React, { useEffect, useState } from 'react';
import { Building2 } from 'lucide-react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { randInt, shuffle } from '../../utils/gameHelpers';

interface SkyTrial {
  tiles: Map<number, number>; // cellIdx -> number shown
  orderedCells: number[]; // cellIdx sorted by ascending number
}

function makeSkyTrial(count: number): SkyTrial {
  const cells = shuffle(Array.from({ length: 16 }, (_, i) => i)).slice(0, count);
  const nums = new Set<number>();
  while (nums.size < count) {
    nums.add(randInt(1, 25));
  }
  const sortedNums = Array.from(nums).sort((a, b) => a - b);
  const tiles = new Map<number, number>();
  cells.forEach((cellIdx, i) => tiles.set(cellIdx, sortedNums[i]));
  return { tiles, orderedCells: cells };
}

export const Skyrise: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const TOTAL_FLOORS = 7;
  const startCount = Math.min(6, 3 + Math.floor((initialTier - 1) / 2));
  const [floor, setFloor] = useState(1);
  const [numCount, setNumCount] = useState(startCount);
  const [trial, setTrial] = useState<SkyTrial>(() => makeSkyTrial(startCount));
  const [phase, setPhase] = useState<'fixate' | 'flash' | 'recall'>('fixate');
  const [stepIdx, setStepIdx] = useState(0);
  const [pickedRight, setPickedRight] = useState<number[]>([]);
  const [towerHeight, setTowerHeight] = useState(0);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [maxCount, setMaxCount] = useState(startCount);
  const [feedback, setFeedback] = useState<{ text: string; kind: 'good' | 'bad' } | null>(null);

  useEffect(() => {
    if (phase === 'fixate') {
      const id = window.setTimeout(() => setPhase('flash'), 600);
      return () => window.clearTimeout(id);
    }
    if (phase === 'flash') {
      const flashMs = Math.max(580, 950 + numCount * 85 - (initialTier - 1) * 45);
      const id = window.setTimeout(() => setPhase('recall'), flashMs);
      return () => window.clearTimeout(id);
    }
  }, [phase, numCount, initialTier]);

  const advanceFloor = (nextScore: number, nextTower: number, nextCount: number, nextMistakes: number) => {
    const nextMax = Math.max(maxCount, nextCount);
    setMaxCount(nextMax);
    if (floor >= TOTAL_FLOORS) {
      const totalClicks = nextTower * 3 + nextMistakes;
      onFinish({
        score: nextScore,
        accuracy: Math.max(0.25, nextTower / TOTAL_FLOORS),
        levelReached: nextMax - 2,
        mistakes: nextMistakes,
        summary: `Built a ${nextTower}-story tower across ${TOTAL_FLOORS} rapid visual flashes!`,
        metrics: [
          { label: 'Tower Height', value: `${nextTower} floors` },
          { label: 'Max Numbers', value: `${nextMax}` },
        ],
      });
      void totalClicks;
    } else {
      window.setTimeout(() => {
        setFloor((f) => f + 1);
        setNumCount(nextCount);
        setTrial(makeSkyTrial(nextCount));
        setPickedRight([]);
        setStepIdx(0);
        setFeedback(null);
        setPhase('fixate');
      }, 750);
    }
  };

  const handleTileClick = (cellIdx: number) => {
    if (phase !== 'recall' || !trial.tiles.has(cellIdx) || pickedRight.includes(cellIdx)) return;

    const expectedCell = trial.orderedCells[stepIdx];
    if (cellIdx === expectedCell) {
      sound.correct();
      const nextPicked = [...pickedRight, cellIdx];
      setPickedRight(nextPicked);

      if (stepIdx + 1 >= trial.orderedCells.length) {
        const pts = 110 + numCount * 35;
        const nextScore = score + pts;
        const nextTower = towerHeight + 1;
        setScore(nextScore);
        setTowerHeight(nextTower);
        setFeedback({ text: `Floor added! (+${pts} pts)`, kind: 'good' });
        advanceFloor(nextScore, nextTower, Math.min(8, numCount + 1), mistakes);
      } else {
        setStepIdx((s) => s + 1);
      }
    } else {
      sound.wrong();
      const nextMistakes = mistakes + 1;
      setMistakes(nextMistakes);
      setFeedback({ text: 'Out of ascending order! Stepping down slightly.', kind: 'bad' });
      advanceFloor(score, towerHeight, Math.max(3, numCount - 1), nextMistakes);
    }
  };

  return (
    <div>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Round</span>
          <span className="hud-val">
            {floor} / {TOTAL_FLOORS}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Tower</span>
          <span className="hud-val">
            <Building2 size={14} style={{ verticalAlign: 'middle' }} /> {towerHeight}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-val" style={{ color: '#f59e0b' }}>
            {score}
          </span>
        </div>
      </div>

      <div className="game-stage" style={{ gap: 18 }}>
        <div style={{ fontWeight: 700, color: '#fde047' }}>
          {phase === 'fixate'
            ? 'Focus on the center ring...'
            : phase === 'flash'
            ? 'Spot the numbers!'
            : `Tap the squares in ASCENDING order (${stepIdx}/${trial.orderedCells.length})`}
        </div>

        <div
          style={{
            position: 'relative',
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 66px)',
            gridTemplateRows: 'repeat(4, 66px)',
            gap: 8,
            padding: 16,
            borderRadius: 6,
            background: '#091225',
            border: '2px solid rgba(245,158,11,0.28)',
          }}
        >
          {/* Center fixation dot */}
          {phase === 'fixate' && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'grid',
                placeItems: 'center',
                pointerEvents: 'none',
                zIndex: 2,
              }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  border: '3px solid #94a3b8',
                }}
              />
            </div>
          )}

          {Array.from({ length: 16 }).map((_, cellIdx) => {
            const num = trial.tiles.get(cellIdx);
            const hasTile = num !== undefined;
            const isSolved = pickedRight.includes(cellIdx);

            return (
              <button
                key={cellIdx}
                disabled={phase !== 'recall' || !hasTile || isSolved}
                onClick={() => handleTileClick(cellIdx)}
                style={{
                  width: 66,
                  height: 66,
                  borderRadius: 4,
                  background: !hasTile
                    ? 'transparent'
                    : isSolved
                    ? '#10b981'
                    : phase === 'flash'
                    ? '#f59e0b'
                    : phase === 'recall'
                    ? '#1e293b'
                    : 'transparent',
                  border: hasTile && phase !== 'fixate'
                    ? isSolved
                      ? '2px solid #a7f3d0'
                      : '2px solid #fbbf24'
                    : '1px solid rgba(148,163,184,0.08)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '1.3rem',
                  fontWeight: 900,
                  color: phase === 'flash' ? '#0f172a' : '#fff',
                }}
              >
                {hasTile && (phase === 'flash' || isSolved) ? num : ''}
              </button>
            );
          })}
        </div>

        {feedback && <div className={`feedback-banner feedback-${feedback.kind}`}>{feedback.text}</div>}
      </div>
    </div>
  );
};
