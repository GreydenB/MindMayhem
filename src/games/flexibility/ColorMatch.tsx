import React, { useCallback, useEffect, useRef, useState } from 'react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { pickRandom, useGameTimer } from '../../utils/gameHelpers';

const COLOR_ITEMS = [
  { name: 'RED', hex: '#ef4444' },
  { name: 'BLUE', hex: '#3b82f6' },
  { name: 'GREEN', hex: '#10b981' },
  { name: 'YELLOW', hex: '#facc15' },
  { name: 'PURPLE', hex: '#a855f7' },
  { name: 'ORANGE', hex: '#f97316' },
];

interface StroopPair {
  topWord: string;
  topInk: string;
  bottomWord: string;
  bottomInkName: string;
  bottomInkHex: string;
}

function makeStroop(tier: number): StroopPair {
  const pool = tier >= 4 ? COLOR_ITEMS : COLOR_ITEMS.slice(0, 4);
  const meaning = pickRandom(pool);
  const topInkItem = pickRandom(pool);
  const shouldMatch = Math.random() < 0.5;
  const bottomInk = shouldMatch
    ? meaning
    : pickRandom(pool.filter((c) => c.name !== meaning.name));
  const conflictProb = Math.min(0.92, 0.72 + (tier - 1) * 0.03);
  const bottomWordItem =
    Math.random() < conflictProb
      ? pickRandom(pool.filter((c) => c.name !== bottomInk.name))
      : bottomInk;

  return {
    topWord: meaning.name,
    topInk: topInkItem.hex,
    bottomWord: bottomWordItem.name,
    bottomInkName: bottomInk.name,
    bottomInkHex: bottomInk.hex,
  };
}

export const ColorMatch: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const DURATION = 45;
  const [pair, setPair] = useState<StroopPair>(() => makeStroop(initialTier));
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
      summary: `Resisted Stroop interference across ${total} cards (${s.correct} accurate)!`,
      metrics: [
        { label: 'Correct', value: `${s.correct}` },
        { label: 'Stroop Slips', value: `${s.wrong}` },
      ],
    });
  }, [onFinish]);

  const timeLeft = useGameTimer(DURATION, handleExpire, true);

  const answer = useCallback(
    (saysYes: boolean) => {
      if (finishedRef.current) return;
      const rt = performance.now() - shownAtRef.current;
      timesRef.current.push(rt);

      const isMatch = pair.topWord === pair.bottomInkName;
      if (saysYes === isMatch) {
        sound.correct();
        const ns = streak + 1;
        setStreak(ns);
        setCorrect((c) => c + 1);
        setScore((sc) => sc + 40 + Math.min(45, ns * 4));
        setFlash('good');
      } else {
        sound.wrong();
        setStreak(0);
        setWrong((w) => w + 1);
        setFlash('bad');
      }
      setPair(makeStroop(initialTier));
      shownAtRef.current = performance.now();
    },
    [pair, streak, initialTier]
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
        <div className="cue">Does the top word name the ink color below?</div>
        <div className="dual">
          <div className="tablet" data-result={flash}><span>Meaning</span><b>{pair.topWord}</b></div>
          <div className="tablet"><span>Ink color</span>
            <b key={pair.bottomWord + pair.bottomInkHex} style={{color:pair.bottomInkHex}}>{pair.bottomWord}</b>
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
