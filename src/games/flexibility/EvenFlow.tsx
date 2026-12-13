import React, { useCallback, useEffect, useRef, useState } from 'react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { pickRandom, useGameTimer } from '../../utils/gameHelpers';

type Dir = 'up' | 'down' | 'left' | 'right';
const DIRS: Dir[] = ['up', 'down', 'left', 'right'];

interface LeafParticle {
  baseX: number; // 0..100
  baseY: number; // 0..100
  scale: number;
  phaseOffset: number;
}

interface LeafTrial {
  id: number;
  color: 'green' | 'orange';
  pointDir: Dir;
  moveDir: Dir;
  leaves: LeafParticle[];
}

function createLeafField(count: number): LeafParticle[] {
  const cols = 4;
  const rows = Math.ceil(count / cols);
  return Array.from({ length: count }, (_, i) => {
    const c = i % cols;
    const r = Math.floor(i / cols);
    return {
      baseX: ((c + 0.5) / cols) * 100 + (Math.random() - 0.5) * 14,
      baseY: ((r + 0.5) / rows) * 100 + (Math.random() - 0.5) * 14,
      scale: 0.78 + (i % 3) * 0.16,
      phaseOffset: Math.random() * 100,
    };
  });
}

function makeLeafTrial(id: number, tier: number): LeafTrial {
  const color = Math.random() < 0.5 ? 'green' : 'orange';
  const pointDir = pickRandom(DIRS);
  const matchProb = Math.max(0.1, 0.32 - (tier - 1) * 0.03);
  const moveDir =
    Math.random() < matchProb ? pointDir : pickRandom(DIRS.filter((d) => d !== pointDir));
  const count = Math.min(16, 12 + Math.floor((tier - 1) / 2));
  return { id, color, pointDir, moveDir, leaves: createLeafField(count) };
}

function dirAngle(d: Dir): number {
  return d === 'right' ? 0 : d === 'down' ? 90 : d === 'left' ? 180 : -90;
}

export const EvenFlow: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const DURATION = 45;
  const [trial, setTrial] = useState<LeafTrial>(() => makeLeafTrial(1, initialTier));
  const [driftPhase, setDriftPhase] = useState(0);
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
      summary: `Tracked pointing vs motion rules across ${total} leaf waves (${s.correct} accurate)!`,
      metrics: [
        { label: 'Correct', value: `${s.correct}` },
        { label: 'Shift Errors', value: `${s.wrong}` },
      ],
    });
  }, [onFinish]);

  const timeLeft = useGameTimer(DURATION, handleExpire, true);

  // Continuous wrap-around drift across the entire large field (calm, readable pace)
  useEffect(() => {
    let acc = 0;
    let raf = 0;
    const speedStep = 0.2 + (initialTier - 1) * 0.025;
    const step = () => {
      acc = (acc + speedStep) % 100;
      setDriftPhase(acc);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [trial.moveDir, initialTier]);

  const respond = useCallback(
    (dir: Dir) => {
      if (finishedRef.current) return;
      const rt = performance.now() - shownAtRef.current;
      timesRef.current.push(rt);

      const expected = trial.color === 'green' ? trial.pointDir : trial.moveDir;
      if (dir === expected) {
        sound.correct();
        const ns = streak + 1;
        setStreak(ns);
        setCorrect((c) => c + 1);
        setScore((sc) => sc + 45 + Math.min(45, ns * 4));
        setFlash('good');
      } else {
        sound.wrong();
        setStreak(0);
        setWrong((w) => w + 1);
        setFlash('bad');
      }
      setTrial((t) => makeLeafTrial(t.id + 1, initialTier));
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

  const leafHex = trial.color === 'green' ? '#34d399' : '#f97316';
  const leafDark = trial.color === 'green' ? '#065f46' : '#7c2d12';

  const wrap = (v: number) => ((v % 100) + 100) % 100;

  return (
    <div>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Time</span>
          <span className="hud-val">{timeLeft.toFixed(1)}s</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Active Rule</span>
          <span className="hud-val" style={{ color: leafHex }}>
            {trial.color === 'green' ? 'GREEN: POINTING' : 'ORANGE: MOVING'}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-val" style={{ color: '#34d399' }}>
            {score}
          </span>
        </div>
      </div>

      <div className="game-stage" style={{ gap: 14, width: '100%' }}>
        <div
          style={{
            display: 'flex',
            gap: 16,
            flexWrap: 'wrap',
            justifyContent: 'center',
            fontSize: '0.84rem',
          }}
        >
          <span style={{ color: '#34d399', fontWeight: 700 }}>Green = Where Leaves POINT</span>
          <span style={{ color: '#fb923c', fontWeight: 700 }}>Orange = Where Leaves MOVE</span>
        </div>

        {/* Full-Width Expanded Leaf Arena */}
        <div
          style={{
            width: '100%',
            maxWidth: 740,
            height: 340,
            borderRadius: 6,
            background: 'radial-gradient(circle at 50% 45%, #11223a, #08101f)',
            border:
              flash === 'good'
                ? '2px solid #22c55e'
                : flash === 'bad'
                ? '2px solid #ef4444'
                : `2px solid ${leafHex}`,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {trial.leaves.map((lf, idx) => {
            const dx =
              trial.moveDir === 'right'
                ? driftPhase
                : trial.moveDir === 'left'
                ? -driftPhase
                : 0;
            const dy =
              trial.moveDir === 'down'
                ? driftPhase
                : trial.moveDir === 'up'
                ? -driftPhase
                : 0;
            const x = wrap(lf.baseX + dx);
            const y = wrap(lf.baseY + dy);

            return (
              <div
                key={idx}
                style={{
                  position: 'absolute',
                  left: `${x}%`,
                  top: `${y}%`,
                  transform: `translate(-50%, -50%) scale(${lf.scale})`,
                  pointerEvents: 'none',
                }}
              >
                <svg
                  width="48"
                  height="48"
                  viewBox="0 0 44 44"
                  style={{ transform: `rotate(${dirAngle(trial.pointDir)}deg)` }}
                >
                  <path
                    d="M5 22 C13 7, 29 9, 40 22 C29 35, 13 37, 5 22 Z"
                    fill={leafHex}
                    stroke="#f8fafc"
                    strokeWidth="1.4"
                  />
                  <line x1="8" y1="22" x2="36" y2="22" stroke={leafDark} strokeWidth="2.2" />
                  <path d="M18 22 L14 15 M24 22 L20 29" stroke={leafDark} strokeWidth="1.4" />
                </svg>
              </div>
            );
          })}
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
