import React, { useCallback, useEffect, useRef, useState } from 'react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { pickRandom, useGameTimer } from '../../utils/gameHelpers';

type Dir = 'up' | 'down' | 'left' | 'right';
const DIRS: Dir[] = ['up', 'down', 'left', 'right'];

interface LeafTrial {
  id: number;
  color: 'green' | 'orange';
  pointDir: Dir;
  moveDir: Dir;
}

function makeLeafTrial(id: number, tier: number): LeafTrial {
  const color = Math.random() < 0.5 ? 'green' : 'orange';
  const pointDir = pickRandom(DIRS);
  const matchProb = Math.max(0.1, 0.32 - (tier - 1) * 0.03);
  const moveDir =
    Math.random() < matchProb ? pointDir : pickRandom(DIRS.filter((d) => d !== pointDir));
  return { id, color, pointDir, moveDir };
}

function dirAngle(d: Dir): number {
  return d === 'right' ? 0 : d === 'down' ? 90 : d === 'left' ? 180 : -90;
}

export const EvenFlow: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const DURATION = 45;
  const [trial, setTrial] = useState<LeafTrial>(() => makeLeafTrial(1, initialTier));
  const [driftOffset, setDriftOffset] = useState({ x: 0, y: 0 });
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

  // Continuous drift loop so motion direction is visibly clear!
  useEffect(() => {
    let phase = 0;
    let raf = 0;
    const speedStep = 0.032 + (initialTier - 1) * 0.004;
    const step = () => {
      phase = (phase + speedStep) % 1;
      const dist = (phase - 0.5) * 84;
      const dx = trial.moveDir === 'right' ? dist : trial.moveDir === 'left' ? -dist : 0;
      const dy = trial.moveDir === 'down' ? dist : trial.moveDir === 'up' ? -dist : 0;
      setDriftOffset({ x: dx, y: dy });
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

  const leafHex = trial.color === 'green' ? '#10b981' : '#f97316';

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
          <span className="hud-val" style={{ color: '#10b981' }}>
            {score}
          </span>
        </div>
      </div>

      <div className="game-stage" style={{ gap: 18 }}>
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center', fontSize: '0.84rem' }}>
          <span style={{ color: '#34d399', fontWeight: 700 }}>🍃 Green = Where Leaves POINT</span>
          <span style={{ color: '#fb923c', fontWeight: 700 }}>🍂 Orange = Where Leaves MOVE</span>
        </div>

        <div
          style={{
            width: 300,
            height: 220,
            borderRadius: 6,
            background: '#091526',
            border:
              flash === 'good'
                ? '2px solid #10b981'
                : flash === 'bad'
                ? '2px solid #ef4444'
                : `2px solid ${leafHex}`,
            position: 'relative',
            overflow: 'hidden',
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <div
            style={{
              transform: `translate(${driftOffset.x}px, ${driftOffset.y}px)`,
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 46px)',
              gap: 12,
            }}
          >
            {[0, 1, 2, 3].map((i) => (
              <svg
                key={i}
                width="44"
                height="44"
                viewBox="0 0 44 44"
                style={{ transform: `rotate(${dirAngle(trial.pointDir)}deg)` }}
              >
                <path
                  d="M6 22 C14 8, 28 10, 39 22 C28 34, 14 36, 6 22 Z"
                  fill={leafHex}
                  stroke="#fff"
                  strokeWidth="1.5"
                />
                <line x1="8" y1="22" x2="34" y2="22" stroke="#0f172a" strokeWidth="2" />
              </svg>
            ))}
          </div>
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
