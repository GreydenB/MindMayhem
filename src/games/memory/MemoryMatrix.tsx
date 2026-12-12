import React, { useEffect, useState } from 'react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { shuffle } from '../../utils/gameHelpers';

function buildTrial(tileCount: number) {
  const gridSize = tileCount <= 4 ? 3 : tileCount <= 7 ? 4 : 5;
  const total = gridSize * gridSize;
  const indices = shuffle(Array.from({ length: total }, (_, i) => i)).slice(0, tileCount);
  return { gridSize, targets: new Set(indices) };
}

export const MemoryMatrix: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const TOTAL_TRIALS = 8;
  const startTiles = Math.min(7, 3 + Math.floor((initialTier - 1) / 2));
  const [trial, setTrial] = useState(1);
  const [tileCount, setTileCount] = useState(startTiles);
  const [board, setBoard] = useState(() => buildTrial(startTiles));
  const [phase, setPhase] = useState<'show' | 'recall' | 'review'>('show');
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [trialErrors, setTrialErrors] = useState(0);
  const [score, setScore] = useState(0);
  const [totalCorrect, setTotalCorrect] = useState(0);
  const [totalMistakes, setTotalMistakes] = useState(0);
  const [maxTiles, setMaxTiles] = useState(startTiles);

  useEffect(() => {
    if (phase !== 'show') return;
    const ms = Math.max(600, 1250 - trial * 40 - (initialTier - 1) * 55);
    const id = window.setTimeout(() => {
      setPhase('recall');
    }, ms);
    return () => window.clearTimeout(id);
  }, [phase, trial, initialTier]);

  const finishOrAdvance = (nextScore: number, nextCorrect: number, nextMistakes: number, errorsInTrial: number) => {
    const nextTiles =
      errorsInTrial === 0
        ? Math.min(11, tileCount + 1)
        : errorsInTrial >= 2
        ? Math.max(3, tileCount - 1)
        : tileCount;
    const nextMax = Math.max(maxTiles, nextTiles);
    setMaxTiles(nextMax);
    setPhase('review');

    window.setTimeout(() => {
      if (trial >= TOTAL_TRIALS) {
        const totalAttempts = nextCorrect + nextMistakes;
        onFinish({
          score: nextScore,
          accuracy: totalAttempts > 0 ? nextCorrect / totalAttempts : 1,
          levelReached: nextMax - 2,
          mistakes: nextMistakes,
          summary: `Completed ${TOTAL_TRIALS} spatial grids, reaching ${nextMax}-tile matrices!`,
          metrics: [
            { label: 'Max Tiles', value: `${nextMax}` },
            { label: 'Correct Tiles', value: `${nextCorrect}` },
            { label: 'Errors', value: `${nextMistakes}` },
          ],
        });
      } else {
        setTrial((t) => t + 1);
        setTileCount(nextTiles);
        setBoard(buildTrial(nextTiles));
        setPicked(new Set());
        setTrialErrors(0);
        setPhase('show');
      }
    }, 650);
  };

  const handleCellClick = (idx: number) => {
    if (phase !== 'recall' || picked.has(idx)) return;
    const nextPicked = new Set(picked);
    nextPicked.add(idx);
    setPicked(nextPicked);

    if (board.targets.has(idx)) {
      sound.correct();
      const nextCorrect = totalCorrect + 1;
      const nextScore = score + 35;
      setTotalCorrect(nextCorrect);
      setScore(nextScore);

      // Check if all targets found
      const foundAll = Array.from(board.targets).every((t) => nextPicked.has(t));
      if (foundAll) {
        const bonus = trialErrors === 0 ? tileCount * 15 : 0;
        const boostedScore = nextScore + bonus;
        setScore(boostedScore);
        finishOrAdvance(boostedScore, nextCorrect, totalMistakes, trialErrors);
      }
    } else {
      sound.wrong();
      const nextTrialErr = trialErrors + 1;
      const nextMistakes = totalMistakes + 1;
      setTrialErrors(nextTrialErr);
      setTotalMistakes(nextMistakes);

      // End trial if 2 mistakes in the same grid
      if (nextTrialErr >= 2) {
        finishOrAdvance(score, totalCorrect, nextMistakes, nextTrialErr);
      }
    }
  };

  const cellPx = board.gridSize === 3 ? 72 : board.gridSize === 4 ? 62 : 52;

  return (
    <div>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Trial</span>
          <span className="hud-val">
            {trial} / {TOTAL_TRIALS}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Tiles</span>
          <span className="hud-val">{tileCount}</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-val" style={{ color: '#3b82f6' }}>
            {score}
          </span>
        </div>
      </div>

      <div className="game-stage" style={{ gap: 18 }}>
        <div style={{ fontWeight: 700, fontSize: '0.96rem', color: 'var(--text-muted)' }}>
          {phase === 'show'
            ? 'Memorize the highlighted tiles...'
            : phase === 'recall'
            ? 'Click all tiles that lit up!'
            : trialErrors === 0
            ? 'Clean sweep! Expanding next grid...'
            : 'Reviewing missed tiles...'}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${board.gridSize}, ${cellPx}px)`,
            gridTemplateRows: `repeat(${board.gridSize}, ${cellPx}px)`,
            gap: 8,
            padding: 14,
            background: '#0a1122',
            borderRadius: 6,
            border: '2px solid rgba(59,130,246,0.28)',
          }}
        >
          {Array.from({ length: board.gridSize * board.gridSize }).map((_, idx) => {
            const isTarget = board.targets.has(idx);
            const isPicked = picked.has(idx);

            let bg = '#16223f';
            let border = '1px solid rgba(148,163,184,0.2)';
            if (phase === 'show' && isTarget) {
              bg = '#38bdf8';
              border = '2px solid #bae6fd';
            } else if (isPicked && isTarget) {
              bg = '#10b981';
              border = '2px solid #a7f3d0';
            } else if (isPicked && !isTarget) {
              bg = '#ef4444';
              border = '2px solid #fca5a5';
            } else if (phase === 'review' && isTarget && !isPicked) {
              bg = 'rgba(56,189,248,0.35)';
              border = '2px dashed #38bdf8';
            }

            return (
              <button
                key={idx}
                onClick={() => handleCellClick(idx)}
                disabled={phase !== 'recall' || isPicked}
                style={{
                  width: cellPx,
                  height: cellPx,
                  borderRadius: 4,
                  background: bg,
                  border,
                  transition: 'background 0.14s ease',
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};
