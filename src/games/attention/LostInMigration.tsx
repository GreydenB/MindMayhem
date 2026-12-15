import React, { useCallback, useEffect, useRef, useState } from 'react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { pickRandom, useGameTimer } from '../../utils/gameHelpers';

type Dir = 'up' | 'down' | 'left' | 'right';
const DIRS: Dir[] = ['up', 'down', 'left', 'right'];

interface FlockTrial {
  centerDir: Dir;
  flankDir: Dir;
  formation: 'cross' | 'lineH' | 'lineV' | 'xshape';
}

function makeTrial(tier: number): FlockTrial {
  const centerDir = pickRandom(DIRS);
  const congruentProb = Math.max(0.14, 0.4 - (tier - 1) * 0.035);
  const congruent = Math.random() < congruentProb;
  const flankDir = congruent ? centerDir : pickRandom(DIRS.filter((d) => d !== centerDir));
  const formation = pickRandom(['cross', 'lineH', 'lineV', 'xshape'] as const);
  return { centerDir, flankDir, formation };
}

// The beak points along the local y-axis. Fold each wing at its own root.
const direction = { up: 0, right: 90, down: 180, left: 270 };
const formations = {
  cross: [[2,1],[1,2],[2,2],[3,2],[2,3]],
  xshape: [[1,1],[3,1],[2,2],[1,3],[3,3]],
  lineH: [[0,2],[1,2],[2,2],[3,2],[4,2]],
  lineV: [[2,0],[2,1],[2,2],[2,3],[2,4]],
};

function Crane({dir}: {dir: Dir}) {
  return (
    <svg className="crane" viewBox="0 0 100 100" style={{rotate: direction[dir] + 'deg'}} role="img" aria-label={dir}>
      <path d="M50 59L35 91 50 85 65 91Z" fill="#254069" />
      <path d="M50 59L50 85 65 91Z" fill="#18274c" />
      {[-1,1].map(sign => (
        <g key={sign} transform={`translate(50 0) scale(${sign} 1)`}>
          <g className="wing">
            <path fill="#183054" d="M3 41L29 26 48 22 39 49 19 65 3 63Z"/>
            <path fill="#354f79" d="M26 32L48 22 39 49 20 62Z"/>
            <path fill="#fff8e3" d="M3 39L31 25 20 57 5 66Z"/>
            <path fill="#c5cbdb" d="M20 57L5 66 3 48 31 25Z"/>
          </g>
        </g>
      ))}
      <path fill="#fb623e" d="M50 1L43 20H57Z"/>
      <path fill="#253653" d="M43 20L50 12 57 20 56 49H44Z"/>
      <path fill="#f86548" d="M50 10L44 16H56Z"/>
      <path fill="#fffbec" d="M44 32L56 32 61 57 50 79 39 57Z"/>
      <path fill="#b6bed5" d="M50 79V32L61 57Z"/>
      <path fill="#fff8e1" d="M43 22L47 24 43 27ZM57 22L53 24 57 27Z"/>
    </svg>
  );
}

export const LostInMigration: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const DURATION = 45;
  const [trial, setTrial] = useState<FlockTrial>(() => makeTrial(initialTier));
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lastPoints, setLastPoints] = useState<string | null>(null);
  const [flash, setFlash] = useState<'good' | 'bad' | null>(null);

  const timesRef = useRef<number[]>([]);
  const shownAtRef = useRef<number>(performance.now());
  const finishedRef = useRef(false);
  const statsRef = useRef({ score: 0, correct: 0, wrong: 0, streak: 0 });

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
      accuracy: total > 0 ? s.correct / total : 0,
      levelReached: Math.max(1, Math.floor(s.correct / 6) + 1),
      avgResponseMs: avgMs,
      mistakes: s.wrong,
      summary: `Spotted the middle bird ${s.correct} times across ${total} migrating flocks!`,
      metrics: [
        { label: 'Correct', value: `${s.correct}` },
        { label: 'Errors', value: `${s.wrong}` },
      ],
    });
  }, [onFinish]);

  const timeLeft = useGameTimer(DURATION, handleExpire, true);

  const respond = useCallback(
    (dir: Dir) => {
      if (finishedRef.current) return;
      const rt = performance.now() - shownAtRef.current;
      timesRef.current.push(rt);

      if (dir === trial.centerDir) {
        sound.correct();
        const ns = statsRef.current.streak + 1;
        const speedBonus = Math.max(0, Math.round(45 - rt * 0.025));
        const streakBonus = Math.min(45, ns * 4);
        const pts = 55 + speedBonus + streakBonus;
        const nextScore = statsRef.current.score + pts;
        const nextCorrect = statsRef.current.correct + 1;

        statsRef.current = {
          score: nextScore,
          correct: nextCorrect,
          wrong: statsRef.current.wrong,
          streak: ns,
        };
        setStreak(ns);
        setCorrect(nextCorrect);
        setScore(nextScore);
        setLastPoints(`+${pts}`);
        setFlash('good');
      } else {
        sound.wrong();
        const nextScore = Math.max(0, statsRef.current.score - 20);
        const nextWrong = statsRef.current.wrong + 1;

        statsRef.current = {
          score: nextScore,
          correct: statsRef.current.correct,
          wrong: nextWrong,
          streak: 0,
        };
        setStreak(0);
        setWrong(nextWrong);
        setScore(nextScore);
        setLastPoints('-20');
        setFlash('bad');
      }
      setTrial(makeTrial(initialTier));
      shownAtRef.current = performance.now();
    },
    [trial, initialTier]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        respond('up');
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        respond('down');
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        respond('left');
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        respond('right');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [respond]);

  return (
    <div>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Time</span>
          <span className="hud-val">{timeLeft.toFixed(1)}s</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Hits / misses</span>
          <span className="hud-val">
            {correct} / {wrong}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Streak</span>
          <span className="hud-val">
            {streak}{' '}
            {lastPoints && (
              <span style={{ fontSize: '0.75rem', color: lastPoints.startsWith('+') ? '#4ade80' : '#fca5a5' }}>
                ({lastPoints})
              </span>
            )}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-val" style={{ color: '#fb923c' }}>
            {score}
          </span>
        </div>
      </div>

      <div className="game-stage flight-stage">
        <div className="cue">Which way is the middle bird flying?</div>
        <div className="flock" key={correct + wrong} data-result={flash}>
          {formations[trial.formation].map(([x,y],i) => (
            <div key={i} style={{gridColumn:x+1, gridRow:y+1}}>
              <Crane dir={i === 2 ? trial.centerDir : trial.flankDir} />
            </div>
          ))}
        </div>
        <div className="dpad-grid">
          <div />
          <button className="dpad-btn" aria-label="up" onClick={() => respond('up')}>
            ↑
          </button>
          <div />
          <button className="dpad-btn" aria-label="left" onClick={() => respond('left')}>
            ←
          </button>
          <button className="dpad-btn" aria-label="down" onClick={() => respond('down')}>
            ↓
          </button>
          <button className="dpad-btn" aria-label="right" onClick={() => respond('right')}>
            →
          </button>
        </div>
      </div>
    </div>
  );
};
