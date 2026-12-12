import React, { useCallback, useEffect, useRef, useState } from 'react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { pickRandom, useGameTimer } from '../../utils/gameHelpers';

const CARD_SYMBOLS = [
  { id: 'moon', label: '🌙', color: '#facc15' },
  { id: 'flame', label: '🔥', color: '#f97316' },
  { id: 'leaf', label: '🍀', color: '#4ade80' },
  { id: 'gem', label: '💎', color: '#38bdf8' },
  { id: 'bolt', label: '⚡', color: '#a855f7' },
];

type CardSym = (typeof CARD_SYMBOLS)[number];

export const MemoryMatch: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const DURATION = 45;
  const startN = initialTier >= 5 ? 3 : 2;
  const [nBack, setNBack] = useState(startN);
  const [history, setHistory] = useState<CardSym[]>(() =>
    Array.from({ length: startN }, () => pickRandom(CARD_SYMBOLS))
  );
  const [revealedCount, setRevealedCount] = useState(0); // first nBack cards are memorized one by one
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [streak, setStreak] = useState(0);
  const [flash, setFlash] = useState<'good' | 'bad' | null>(null);

  const timesRef = useRef<number[]>([]);
  const shownAtRef = useRef<number>(performance.now());
  const finishedRef = useRef(false);
  const statsRef = useRef({ score, correct, wrong, nBack });
  statsRef.current = { score, correct, wrong, nBack };

  const activePhase = revealedCount >= nBack;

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
      levelReached: s.nBack,
      avgResponseMs: avgMs,
      mistakes: s.wrong,
      summary: `Completed ${total} ${s.nBack}-back comparisons (${s.correct} accurate)!`,
      metrics: [
        { label: 'Correct', value: `${s.correct}` },
        { label: 'Max N-Back', value: `${s.nBack}-back` },
      ],
    });
  }, [onFinish]);

  const timeLeft = useGameTimer(DURATION, handleExpire, activePhase);

  const advanceSetup = () => {
    sound.click();
    const next = revealedCount + 1;
    setRevealedCount(next);
    if (next >= nBack) {
      // Spawn first test card
      const target = history[history.length - nBack];
      const nextCard = Math.random() < 0.45 ? target : pickRandom(CARD_SYMBOLS);
      setHistory((h) => [...h, nextCard]);
      shownAtRef.current = performance.now();
    }
  };

  const answer = useCallback(
    (saysMatch: boolean) => {
      if (!activePhase || finishedRef.current) return;
      const rt = performance.now() - shownAtRef.current;
      timesRef.current.push(rt);

      const curCard = history[history.length - 1];
      const targetCard = history[history.length - 1 - nBack];
      const isMatch = curCard.id === targetCard.id;

      let nextN = nBack;
      if (saysMatch === isMatch) {
        sound.correct();
        const nextStreak = streak + 1;
        setStreak(nextStreak);
        setCorrect((c) => c + 1);
        setScore((sc) => sc + (nBack === 3 ? 115 : 75) + Math.min(40, nextStreak * 4));
        setFlash('good');
        const upgradeStreak = initialTier >= 3 ? 4 : 6;
        if (nextStreak >= upgradeStreak && nBack === 2) {
          nextN = 3;
          setNBack(3);
          sound.levelUp();
        }
      } else {
        sound.wrong();
        setWrong((w) => w + 1);
        setStreak(0);
        setFlash('bad');
      }

      const nextTarget = history[history.length - nextN];
      const spawned =
        Math.random() < 0.46 && nextTarget ? nextTarget : pickRandom(CARD_SYMBOLS);
      setHistory((h) => [...h, spawned]);
      shownAtRef.current = performance.now();
    },
    [activePhase, history, nBack, streak]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!activePhase) {
        if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') {
          e.preventDefault();
          advanceSetup();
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

  // Track slots displayed: up to 4 cards (3 face-down on left, 1 face-up on right)
  const trackCards = activePhase
    ? history.slice(-4)
    : history.slice(0, revealedCount + 1);

  return (
    <div>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Time</span>
          <span className="hud-val">{timeLeft.toFixed(1)}s</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Mode</span>
          <span className="hud-val" style={{ color: nBack === 3 ? '#f59e0b' : '#3b82f6' }}>
            {nBack}-Back {nBack === 3 ? 'OVERDRIVE' : ''}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Streak</span>
          <span className="hud-val">{streak}</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-val" style={{ color: '#3b82f6' }}>
            {score}
          </span>
        </div>
      </div>

      <div className="game-stage" style={{ gap: 22 }}>
        {!activePhase ? (
          <>
            <div style={{ fontWeight: 700, fontSize: '1rem' }}>
              Memorize initial card {revealedCount + 1} of {nBack}:
            </div>
            <div
              style={{
                width: 120,
                height: 150,
                borderRadius: 6,
                background: '#0f1c36',
                border: '2px solid #3b82f6',
                display: 'grid',
                placeItems: 'center',
                fontSize: '3.2rem',
              }}
            >
              {history[revealedCount].label}
            </div>
            <button className="btn btn-primary" onClick={advanceSetup}>
              Next Card (Space)
            </button>
          </>
        ) : (
          <>
            <div style={{ fontSize: '0.92rem', color: 'var(--text-muted)', textAlign: 'center' }}>
              Does the <strong style={{ color: '#fff' }}>Face-Up Card</strong> match the{' '}
              <strong style={{ color: '#f59e0b' }}>Highlighted Card ({nBack} back)</strong>?
            </div>

            <div style={{ display: 'flex', gap: 12, alignItems: 'center', justifyContent: 'center' }}>
              {trackCards.map((c, idx) => {
                const isCurrent = idx === trackCards.length - 1;
                const isTarget = idx === trackCards.length - 1 - nBack;
                return (
                  <div
                    key={`${history.length}-${idx}`}
                    style={{
                      width: isCurrent ? 104 : 82,
                      height: isCurrent ? 132 : 108,
                      borderRadius: 6,
                      background: isCurrent
                        ? '#102040'
                        : isTarget
                        ? 'rgba(245,158,11,0.16)'
                        : '#0a1224',
                      border: isCurrent
                        ? flash === 'good'
                          ? '3px solid #10b981'
                          : flash === 'bad'
                          ? '3px solid #ef4444'
                          : '2px solid #3b82f6'
                        : isTarget
                        ? '2px dashed #f59e0b'
                        : '1px solid var(--border)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: isCurrent ? '2.8rem' : '1.4rem',
                      color: isTarget ? '#fbbf24' : '#475569',
                      fontWeight: 800,
                    }}
                  >
                    {isCurrent ? c.label : isTarget ? `? (${nBack})` : '?'}
                  </div>
                );
              })}
            </div>

            <div style={{ display: 'flex', gap: 14 }}>
              <button
                className="btn btn-danger"
                style={{ minWidth: 130, padding: '14px 20px' }}
                onClick={() => answer(false)}
              >
                ← No Match
              </button>
              <button
                className="btn btn-success"
                style={{ minWidth: 130, padding: '14px 20px' }}
                onClick={() => answer(true)}
              >
                Match →
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
