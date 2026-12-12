import React, { useCallback, useEffect, useRef, useState } from 'react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { pickRandom, useGameTimer } from '../../utils/gameHelpers';

type Dir = 'up' | 'down' | 'left' | 'right';
const DIRS: Dir[] = ['up', 'down', 'left', 'right'];

interface FlockTrial {
  centerDir: Dir;
  flankDir: Dir;
  formation: 'cross' | 'lineH' | 'lineV' | 'vshape';
}

function makeTrial(tier: number): FlockTrial {
  const centerDir = pickRandom(DIRS);
  const congruentProb = Math.max(0.14, 0.4 - (tier - 1) * 0.035);
  const congruent = Math.random() < congruentProb;
  const flankDir = congruent ? centerDir : pickRandom(DIRS.filter((d) => d !== centerDir));
  const formation = pickRandom(['cross', 'lineH', 'lineV', 'vshape'] as const);
  return { centerDir, flankDir, formation };
}

function dirRotation(d: Dir): number {
  return d === 'right' ? 0 : d === 'down' ? 90 : d === 'left' ? 180 : -90;
}

const BirdSvg: React.FC<{ dir: Dir; isCenter?: boolean }> = ({ dir, isCenter }) => (
  <svg
    width="50"
    height="50"
    viewBox="0 0 60 60"
    style={{ transform: `rotate(${dirRotation(dir)}deg)` }}
  >
    <path
      d="M10 30 L42 16 L34 30 L42 44 Z"
      fill={isCenter ? '#f59e0b' : '#38bdf8'}
      stroke={isCenter ? '#fef08a' : '#bae6fd'}
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <polygon points="42,26 54,30 42,34" fill="#fb923c" />
  </svg>
);

export const LostInMigration: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const DURATION = 45;
  const [trial, setTrial] = useState<FlockTrial>(() => makeTrial(initialTier));
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [streak, setStreak] = useState(0);
  const [flash, setFlash] = useState<'good' | 'bad' | null>(null);

  const timesRef = useRef<number[]>([]);
  const shownAtRef = useRef<number>(performance.now());
  const finishedRef = useRef(false);
  const statsRef = useRef({ score, correct, wrong });
  statsRef.current = { score, correct, wrong };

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
      levelReached: Math.max(1, Math.floor(s.correct / 8) + 1),
      avgResponseMs: avgMs,
      mistakes: s.wrong,
      summary: `Spotted the lead bird ${s.correct} times across ${total} migrating flocks!`,
      metrics: [
        { label: 'Correct', value: `${s.correct}` },
        { label: 'Distracted Errors', value: `${s.wrong}` },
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
        const ns = streak + 1;
        setStreak(ns);
        setCorrect((c) => c + 1);
        setScore((sc) => sc + 40 + Math.min(40, ns * 3));
        setFlash('good');
      } else {
        sound.wrong();
        setStreak(0);
        setWrong((w) => w + 1);
        setFlash('bad');
      }
      setTrial(makeTrial(initialTier));
      shownAtRef.current = performance.now();
    },
    [trial, streak, initialTier]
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
            <BirdSvg key={i} dir={i === 2 ? trial.centerDir : trial.flankDir} isCenter={i === 2} />
          ))}
        </div>
      );
    }
    if (trial.formation === 'lineV') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <BirdSvg key={i} dir={i === 2 ? trial.centerDir : trial.flankDir} isCenter={i === 2} />
          ))}
        </div>
      );
    }
    // Cross or V-shape on 3x3 grid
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
                  <BirdSvg dir={isC ? trial.centerDir : trial.flankDir} isCenter={isC} />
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
          <span className="hud-label">Streak</span>
          <span className="hud-val">{streak}</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-val" style={{ color: '#f59e0b' }}>
            {score}
          </span>
        </div>
      </div>

      <div className="game-stage" style={{ gap: 20 }}>
        <div style={{ fontSize: '0.92rem', color: 'var(--text-muted)' }}>
          Which direction is the <strong style={{ color: '#f59e0b' }}>CENTER gold bird</strong>{' '}
          flying? Ignore the blue flockmates!
        </div>

        <div
          style={{
            minHeight: 195,
            minWidth: 280,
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
