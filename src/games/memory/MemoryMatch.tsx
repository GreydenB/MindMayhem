import { Moon, Flame, Clover, Gem, Zap } from 'lucide-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { pickRandom, useGameTimer } from '../../utils/gameHelpers';

const CARD_SYMBOLS = [
  { id: 'moon', icon: Moon, color: '#facc15' },
  { id: 'flame', icon: Flame, color: '#f97316' },
  { id: 'leaf', icon: Clover, color: '#4ade80' },
  { id: 'gem', icon: Gem, color: '#38bdf8' },
  { id: 'bolt', icon: Zap, color: '#a855f7' },
];

type CardSym = (typeof CARD_SYMBOLS)[number];

function Emblem({card}: {card:CardSym}) {
  const Icon = card.icon;
  return <Icon size="58%" aria-label={card.id} color={card.color} fill={card.color} stroke="#fff6da" strokeWidth={1.1} />;
}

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
            <div className="cue">Memorize card {revealedCount + 1} of {nBack}</div>
            <div key={revealedCount} className="tablet token"><Emblem card={history[revealedCount]} /></div>
            <button className="btn btn-primary" onClick={advanceSetup}>
              Next Card (Space)
            </button>
          </>
        ) : (
          <>
            <div className="cue">Does this match the card {nBack} places back?</div>
            <div className="deck">
              {trackCards.map((c, idx) => {
                const isCurrent = idx === trackCards.length - 1;
                const isTarget = idx === trackCards.length - 1 - nBack;
                return (
                  <div key={`${history.length}-${idx}`} className="tablet" data-back={!isCurrent}
                    data-result={isCurrent ? flash : null} data-target={isTarget}>
                    {isCurrent ? <Emblem card={c} /> : isTarget ? '?' : ''}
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
