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

function dirRotation(d: Dir): number {
  return d === 'right' ? 0 : d === 'down' ? 90 : d === 'left' ? 180 : -90;
}

/** All birds share the exact same color so attention must lock onto the middle position. */
const BirdSvg: React.FC<{ dir: Dir }> = ({ dir }) => (
  <svg
    width="50"
    height="50"
    viewBox="0 0 60 60"
    style={{ transform: `rotate(${dirRotation(dir)}deg)` }}
  >
    <path
      d="M10 30 L42 15 L34 30 L42 45 Z"
      fill="#38bdf8"
      stroke="#e0f2fe"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <polygon points="42,26 55,30 42,34" fill="#bae6fd" />
  </svg>
);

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

  const renderFormation = () => {
    if (trial.formation === 'lineH') {
      return (
        <div style={{ display: 'flex', gap: 10 }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <BirdSvg key={i} dir={i === 2 ? trial.centerDir : trial.flankDir} />
          ))}
        </div>
      );
    }
    if (trial.formation === 'lineV') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <BirdSvg key={i} dir={i === 2 ? trial.centerDir : trial.flankDir} />
          ))}
        </div>
      );
    }
    const activeSet =
      trial.formation === 'cross'
        ? new Set(['0,1', '1,0', '1,1', '1,2', '2,1'])
        : new Set(['0,0', '0,2', '1,1', '2,0', '2,2']);
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 54px)', gap: 6 }}>
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => {
            const k = `${r},${c}`;
            const isC = r === 1 && c === 1;
            return (
              <div key={k} style={{ width: 54, height: 54, display: 'grid', placeItems: 'center' }}>
                {activeSet.has(k) && (
                  <BirdSvg dir={isC ? trial.centerDir : trial.flankDir} />
                )}
              </div>
            );
          })
        )}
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
          <span className="hud-label">Correct / Err</span>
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

      <div className="game-stage" style={{ gap: 20 }}>
        <div style={{ fontSize: '0.92rem', color: 'var(--text-muted)', textAlign: 'center' }}>
          Which direction is the <strong style={{ color: '#ffffff' }}>MIDDLE bird</strong> flying?
          Ignore the surrounding flock!
        </div>

        <div
          style={{
            minHeight: 205,
            minWidth: 290,
            padding: 20,
            borderRadius: 6,
            background: '#0a162c',
            border:
              flash === 'good'
                ? '2px solid #10b981'
                : flash === 'bad'
                ? '2px solid #ef4444'
                : '2px solid var(--border)',
            display: 'grid',
            placeItems: 'center',
          }}
        >
          {renderFormation()}
        </div>

        <div className="dpad-grid">
          <div />
          <button className="dpad-btn" onClick={() => respond('up')}>
            ↑
          </button>
          <div />
          <button className="dpad-btn" onClick={() => respond('left')}>
            ←
          </button>
          <button className="dpad-btn" onClick={() => respond('down')}>
            ↓
          </button>
          <button className="dpad-btn" onClick={() => respond('right')}>
            →
          </button>
        </div>
      </div>
    </div>
  );
};
