import { Sprite } from '../../components/Sprite';
import React, { useEffect, useState } from 'react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { randInt } from '../../utils/gameHelpers';

function generateFrogPath(gridSize: number, length: number): number[] {
  const total = gridSize * gridSize;
  const path: number[] = [randInt(0, total - 1)];
  while (path.length < length) {
    const cur = path[path.length - 1];
    const r = Math.floor(cur / gridSize);
    const c = cur % gridSize;
    const neighbors: number[] = [];
    for (const [dr, dc] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
    ]) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < gridSize && nc >= 0 && nc < gridSize) {
        const idx = nr * gridSize + nc;
        if (idx !== cur) neighbors.push(idx);
      }
    }
    // Prefer unvisited neighbors when possible
    const fresh = neighbors.filter((n) => !path.includes(n));
    const pool = fresh.length > 0 ? fresh : neighbors;
    path.push(pool[randInt(0, pool.length - 1)]);
  }
  return path;
}

export const FollowThatFrog: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const TOTAL_ROUNDS = 6;
  const startLen = Math.min(6, 3 + Math.floor((initialTier - 1) / 2));
  const startGrid = startLen >= 5 ? 4 : 3;
  const [round, setRound] = useState(1);
  const [gridSize, setGridSize] = useState(startGrid);
  const [path, setPath] = useState<number[]>(() => generateFrogPath(startGrid, startLen));
  const [phase, setPhase] = useState<'watch' | 'recall' | 'pause'>('watch');
  const [watchStep, setWatchStep] = useState(0);
  const [playerPath, setPlayerPath] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [perfectRounds, setPerfectRounds] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [maxLen, setMaxLen] = useState(startLen);
  const [feedback, setFeedback] = useState<{ text: string; kind: 'good' | 'bad' | 'info' } | null>(
    null
  );

  // Animate frog hopping across lily pads
  useEffect(() => {
    if (phase !== 'watch') return;
    setWatchStep(0);
    let idx = 0;
    sound.tone(440, 0.08, 'sine', 0.08);
    const hopMs = Math.max(360, 640 - (initialTier - 1) * 30);
    const id = window.setInterval(() => {
      idx++;
      if (idx >= path.length) {
        window.clearInterval(id);
        setPhase('recall');
        setPlayerPath([]);
      } else {
        setWatchStep(idx);
        sound.tone(440 + idx * 45, 0.08, 'sine', 0.08);
      }
    }, hopMs);
    return () => window.clearInterval(id);
  }, [phase, path, initialTier]);

  const startNextRound = (nextRound: number, nextGrid: number, nextLen: number, curScore: number, curPerf: number, curErr: number) => {
    if (nextRound > TOTAL_ROUNDS) {
      const acc = Math.max(0.25, curPerf / TOTAL_ROUNDS);
      onFinish({
        score: curScore,
        accuracy: acc,
        levelReached: maxLen,
        mistakes: curErr,
        summary: `Tracked the frog accurately on ${curPerf} of ${TOTAL_ROUNDS} pond hops (up to ${maxLen} pads)!`,
        metrics: [
          { label: 'Perfect Paths', value: `${curPerf}/${TOTAL_ROUNDS}` },
          { label: 'Longest Path', value: `${maxLen} pads` },
        ],
      });
      return;
    }
    setRound(nextRound);
    setGridSize(nextGrid);
    setPath(generateFrogPath(nextGrid, nextLen));
    setPlayerPath([]);
    setFeedback(null);
    setPhase('watch');
  };

  const handlePadClick = (padIdx: number) => {
    if (phase !== 'recall') return;
    const expected = path[playerPath.length];

    if (padIdx === expected) {
      sound.correct();
      const nextPlayer = [...playerPath, padIdx];
      setPlayerPath(nextPlayer);

      if (nextPlayer.length === path.length) {
        const pts = 120 + path.length * 30;
        const nextScore = score + pts;
        const nextPerf = perfectRounds + 1;
        const nextLen = Math.min(9, path.length + 1);
        const nextGrid = nextLen >= 5 ? 4 : 3;
        setScore(nextScore);
        setPerfectRounds(nextPerf);
        setMaxLen((m) => Math.max(m, nextLen));
        setPhase('pause');
        setFeedback({ text: `Perfect hop sequence! (+${pts} pts)`, kind: 'good' });
        window.setTimeout(() => startNextRound(round + 1, nextGrid, nextLen, nextScore, nextPerf, mistakes), 800);
      }
    } else {
      sound.wrong();
      const nextErr = mistakes + 1;
      setMistakes(nextErr);
      setPhase('pause');
      const nextLen = Math.max(3, path.length - 1);
      const nextGrid = nextLen >= 5 ? 4 : 3;
      setFeedback({ text: 'Wrong lily pad! Stepping slightly shorter next round.', kind: 'bad' });
      window.setTimeout(() => startNextRound(round + 1, nextGrid, nextLen, score, perfectRounds, nextErr), 900);
    }
  };

  return (
    <div>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Round</span>
          <span className="hud-val">
            {round} / {TOTAL_ROUNDS}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Path Length</span>
          <span className="hud-val">{path.length} hops</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-val" style={{ color: '#3b82f6' }}>
            {score}
          </span>
        </div>
      </div>

      <div className="game-stage" style={{ gap: 18 }}>
        <div className="cue">
          {phase === 'watch'
            ? `Watch the frog hop... (${watchStep + 1}/${path.length})`
            : phase === 'recall'
            ? `Your turn! Tap lily pads in order (${playerPath.length}/${path.length})`
            : 'Preparing next pond...'}
        </div>

        <div
          style={{
            display: 'grid',
            width: '100%',
            maxWidth: gridSize * 92 + 26,
            gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
            gap: 10,
            padding: 12,
            borderRadius: 30,
            background: 'radial-gradient(ellipse, #318f85, #256e79)',
            boxShadow:'0 9px #205265,0 22px 23px #21365233',
            border: '2px solid rgba(59,130,246,0.35)',
          }}
        >
          {Array.from({ length: gridSize * gridSize }).map((_, idx) => {
            const isFrogHere = phase === 'watch' && path[watchStep] === idx;
            const clickedStep = playerPath.lastIndexOf(idx);
            const isClicked = clickedStep !== -1;

            return (
              <button
                key={idx}
                aria-label={'Lily pad ' + (idx + 1)}
                onClick={() => handlePadClick(idx)}
                disabled={phase !== 'recall'}
                style={{
                  aspectRatio: '1',
                  padding: 0,
                  opacity: 1,
                  animation:isFrogHere ? 'hop .3s ease-out' : undefined,
                  background: 'url(/mini/wildlife/pad.webp) center / contain no-repeat',
                  borderRadius: '50%',
                  boxShadow: isClicked ? 'inset 0 0 0 3px #acffde' : undefined,
                  textShadow: '0 1px 4px #021a14',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: isFrogHere ? '2rem' : '1rem',
                  fontWeight: 800,
                  color: '#fff',
                  transform: isFrogHere ? 'scale(1.08)' : 'scale(1)',
                  transition: 'transform 0.15s ease, background 0.15s ease',
                }}
              >
                {isFrogHere ? <Sprite name="wildlife/frog" size="90%" alt="Frog" /> : isClicked ? clickedStep + 1 : ''}
              </button>
            );
          })}
        </div>

        {feedback && <div className={`feedback-banner feedback-${feedback.kind}`}>{feedback.text}</div>}
      </div>
    </div>
  );
};
