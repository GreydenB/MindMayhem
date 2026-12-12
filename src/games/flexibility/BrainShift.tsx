import React, { useCallback, useEffect, useRef, useState } from 'react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { pickRandom, randInt, useGameTimer } from '../../utils/gameHelpers';

const VOWELS = ['A', 'E', 'I', 'O', 'U'];
const CONSONANTS = ['B', 'D', 'F', 'G', 'K', 'M', 'P', 'R', 'S', 'T'];

interface ShiftCard {
  position: 'top' | 'bottom';
  num: number;
  letter: string;
}

function makeCard(): ShiftCard {
  const position = Math.random() < 0.5 ? 'top' : 'bottom';
  const num = randInt(2, 9);
  const letter = Math.random() < 0.5 ? pickRandom(VOWELS) : pickRandom(CONSONANTS);
  return { position, num, letter };
}

export const BrainShift: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const DURATION = 45;
  const [card, setCard] = useState<ShiftCard>(() => makeCard());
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
      levelReached: Math.max(1, Math.floor(s.correct / 7) + 1),
      avgResponseMs: avgMs,
      mistakes: s.wrong,
      summary: `Switched between number & letter rules across ${total} trials (${s.correct} accurate)!`,
      metrics: [
        { label: 'Correct', value: `${s.correct}` },
        { label: 'Switch Errors', value: `${s.wrong}` },
      ],
    });
  }, [onFinish]);

  const timeLeft = useGameTimer(DURATION, handleExpire, true);

  const answer = useCallback(
    (saysYes: boolean) => {
      if (finishedRef.current) return;
      const rt = performance.now() - shownAtRef.current;
      timesRef.current.push(rt);

      const expected =
        card.position === 'top' ? card.num % 2 === 0 : VOWELS.includes(card.letter);

      if (saysYes === expected) {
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
      setCard(makeCard());
      shownAtRef.current = performance.now();
    },
    [card, streak]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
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
  }, [answer]);

  const ruleOpacity =
    initialTier >= 5 || streak >= 8
      ? 0.08
      : initialTier >= 3 || streak >= 4
      ? 0.4
      : 1;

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
          <span className="hud-val" style={{ color: '#10b981' }}>
            {score}
          </span>
        </div>
      </div>

      <div className="game-stage" style={{ gap: 18 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, width: 260 }}>
          {/* Top Slot */}
          <div
            style={{
              height: 112,
              borderRadius: 6,
              background: card.position === 'top' ? '#10243d' : '#0a1222',
              border:
                card.position === 'top'
                  ? flash === 'good'
                    ? '2px solid #10b981'
                    : flash === 'bad'
                    ? '2px solid #ef4444'
                    : '2px solid #38bdf8'
                  : '1px dashed rgba(148,163,184,0.2)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                fontSize: '0.76rem',
                color: '#38bdf8',
                fontWeight: 700,
                opacity: ruleOpacity,
                transition: 'opacity 0.4s',
              }}
            >
              IS THE NUMBER EVEN?
            </div>
            {card.position === 'top' && (
              <div style={{ fontSize: '2.4rem', fontWeight: 900, fontFamily: 'var(--font-mono)' }}>
                {card.num}
                {card.letter}
              </div>
            )}
          </div>

          {/* Bottom Slot */}
          <div
            style={{
              height: 112,
              borderRadius: 6,
              background: card.position === 'bottom' ? '#102826' : '#0a1222',
              border:
                card.position === 'bottom'
                  ? flash === 'good'
                    ? '2px solid #10b981'
                    : flash === 'bad'
                    ? '2px solid #ef4444'
                    : '2px solid #10b981'
                  : '1px dashed rgba(148,163,184,0.2)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                fontSize: '0.76rem',
                color: '#34d399',
                fontWeight: 700,
                opacity: ruleOpacity,
                transition: 'opacity 0.4s',
              }}
            >
              IS THE LETTER A VOWEL?
            </div>
            {card.position === 'bottom' && (
              <div style={{ fontSize: '2.4rem', fontWeight: 900, fontFamily: 'var(--font-mono)' }}>
                {card.num}
                {card.letter}
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 14 }}>
          <button
            className="btn btn-danger"
            style={{ minWidth: 130, padding: '14px 20px' }}
            onClick={() => answer(false)}
          >
            ← NO
          </button>
          <button
            className="btn btn-success"
            style={{ minWidth: 130, padding: '14px 20px' }}
            onClick={() => answer(true)}
          >
            YES →
          </button>
        </div>
      </div>
    </div>
  );
};
