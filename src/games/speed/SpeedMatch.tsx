import React, { useCallback, useEffect, useRef, useState } from 'react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { pickRandom, useGameTimer } from '../../utils/gameHelpers';

interface SymbolCard {
  id: string;
  shape: 'circle' | 'triangle' | 'square' | 'star' | 'hex';
  color: string;
}

const SYMBOLS: SymbolCard[] = [
  { id: 'c-cyan', shape: 'circle', color: '#38bdf8' },
  { id: 't-amber', shape: 'triangle', color: '#fbbf24' },
  { id: 's-pink', shape: 'square', color: '#f472b6' },
  { id: 'st-green', shape: 'star', color: '#34d399' },
  { id: 'h-violet', shape: 'hex', color: '#a78bfa' },
  { id: 'c-amber', shape: 'circle', color: '#fbbf24' },
  { id: 't-cyan', shape: 'triangle', color: '#38bdf8' },
];

function drawSymbol(s: SymbolCard) {
  return (
    <svg width="92" height="92" viewBox="0 0 100 100">
      {s.shape === 'circle' && <circle cx="50" cy="50" r="36" fill={s.color} />}
      {s.shape === 'square' && <rect x="16" y="16" width="68" height="68" rx="6" fill={s.color} />}
      {s.shape === 'triangle' && (
        <polygon points="50,12 88,84 12,84" fill={s.color} strokeLinejoin="round" />
      )}
      {s.shape === 'hex' && (
        <polygon points="50,10 85,30 85,70 50,90 15,70 15,30" fill={s.color} />
      )}
      {s.shape === 'star' && (
        <polygon
          points="50,10 61,36 90,38 68,57 75,86 50,70 25,86 32,57 10,38 39,36"
          fill={s.color}
        />
      )}
    </svg>
  );
}

export const SpeedMatch: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const DURATION = 45;
  const activePool = initialTier >= 4 ? SYMBOLS : SYMBOLS.slice(0, 5);
  const [started, setStarted] = useState(false);
  const [prevCard, setPrevCard] = useState<SymbolCard>(() => pickRandom(activePool));
  const [curCard, setCurCard] = useState<SymbolCard>(() => pickRandom(activePool));
  const [turnCount, setTurnCount] = useState(0);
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
      summary: `Completed ${total} rapid comparisons (${s.correct} right, ${s.wrong} wrong).`,
      metrics: [
        { label: 'Correct', value: `${s.correct}` },
        { label: 'Wrong', value: `${s.wrong}` },
      ],
    });
  }, [onFinish]);

  const timeLeft = useGameTimer(DURATION, handleExpire, started);

  const nextSymbol = (current: SymbolCard) => {
    if (Math.random() < 0.48) return current;
    const others = activePool.filter((x) => x.id !== current.id);
    return pickRandom(others);
  };

  const startPlay = () => {
    sound.click();
    const next = nextSymbol(prevCard);
    setCurCard(next);
    setTurnCount(1);
    setStarted(true);
    shownAtRef.current = performance.now();
  };

  const answer = useCallback(
    (saysMatch: boolean) => {
      if (!started || finishedRef.current) return;
      const rt = performance.now() - shownAtRef.current;
      timesRef.current.push(rt);

      const isMatch = curCard.id === prevCard.id;
      if (saysMatch === isMatch) {
        sound.correct();
        const nextStreak = streak + 1;
        const mult = Math.min(4, 1 + Math.floor(nextStreak / 5));
        setScore((s) => s + 30 * mult);
        setCorrect((c) => c + 1);
        setStreak(nextStreak);
        setFlash('good');
      } else {
        sound.wrong();
        setWrong((w) => w + 1);
        setStreak(0);
        setFlash('bad');
      }

      const next = nextSymbol(curCard);
      setPrevCard(curCard);
      setCurCard(next);
      setTurnCount((t) => t + 1);
      shownAtRef.current = performance.now();
    },
    [started, curCard, prevCard, streak]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!started) {
        if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') {
          e.preventDefault();
          startPlay();
        }
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        answer(false);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        answer(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const mult = Math.min(4, 1 + Math.floor(streak / 5));

  return (
    <div>
      <style>{`
        @keyframes snapCardIn {
          0% {
            opacity: 0.35;
            transform: translateX(34px) scale(0.92);
          }
          100% {
            opacity: 1;
            transform: translateX(0) scale(1);
          }
        }
      `}</style>

      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Time</span>
          <span className="hud-val">{timeLeft.toFixed(1)}s</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Multiplier</span>
          <span className="hud-val" style={{ color: '#fbbf24' }}>
            {mult}x ({streak})
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Card</span>
          <span className="hud-val">#{turnCount}</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-val" style={{ color: '#38bdf8' }}>
            {score}
          </span>
        </div>
      </div>

      <div className="game-stage" style={{ gap: 22 }}>
        {!started ? (
          <>
            <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>
              Memorize the starting symbol:
            </div>
            <div
              style={{
                width: 156,
                height: 156,
                borderRadius: 6,
                background: '#0d172f',
                border: '2px solid #38bdf8',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              {drawSymbol(prevCard)}
            </div>
            <button className="btn btn-primary" onClick={startPlay}>
              Begin! (Space / Right Arrow)
            </button>
          </>
        ) : (
          <>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
              Does this match the <strong>immediately previous</strong> symbol?
            </div>
            <div
              key={turnCount}
              style={{
                width: 168,
                height: 168,
                borderRadius: 6,
                background: '#0d172f',
                border:
                  flash === 'good'
                    ? '3px solid #22c55e'
                    : flash === 'bad'
                    ? '3px solid #ef4444'
                    : '2px solid var(--border-strong)',
                display: 'grid',
                placeItems: 'center',
                animation: 'snapCardIn 150ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {drawSymbol(curCard)}
            </div>

            <div style={{ display: 'flex', gap: 14 }}>
              <button
                className="btn btn-danger"
                style={{ minWidth: 130, padding: '14px 20px', fontSize: '1rem' }}
                onClick={() => answer(false)}
              >
                ← NO
              </button>
              <button
                className="btn btn-success"
                style={{ minWidth: 130, padding: '14px 20px', fontSize: '1rem' }}
                onClick={() => answer(true)}
              >
                YES →
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
