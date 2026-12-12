import React, { useCallback, useEffect, useRef, useState } from 'react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { pickRandom, shuffle, useGameTimer } from '../../utils/gameHelpers';

interface Animal {
  id: string;
  name: string;
  emoji: string;
}

const ANIMALS: Animal[] = [
  { id: 'otter', name: 'Otter', emoji: '🦦' },
  { id: 'beaver', name: 'Beaver', emoji: '🦫' },
  { id: 'frog', name: 'Frog', emoji: '🐸' },
  { id: 'duck', name: 'Duck', emoji: '🦆' },
  { id: 'turtle', name: 'Turtle', emoji: '🐢' },
  { id: 'swan', name: 'Swan', emoji: '🦢' },
  { id: 'crab', name: 'Crab', emoji: '🦀' },
  { id: 'fish', name: 'Salmon', emoji: '🐟' },
];

function makeInitialGroup(groupSize: number): Animal[] {
  return shuffle(ANIMALS).slice(0, groupSize);
}

function makeNextGroup(prevGroup: Animal[], groupSize: number): { group: Animal[]; matchId: string } {
  const carry = pickRandom(prevGroup);
  const pool = ANIMALS.filter((a) => !prevGroup.some((p) => p.id === a.id));
  const fresh = shuffle(pool).slice(0, groupSize - 1);
  return {
    group: shuffle([carry, ...fresh]),
    matchId: carry.id,
  };
}

export const RiverRanger: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const DURATION = 45;
  const groupSize = initialTier >= 4 ? 4 : 3;
  const [started, setStarted] = useState(false);
  const [prevGroup, setPrevGroup] = useState<Animal[]>(() => makeInitialGroup(groupSize));
  const [curGroup, setCurGroup] = useState<Animal[]>([]);
  const [matchId, setMatchId] = useState<string>('');
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [streak, setStreak] = useState(0);
  const [distance, setDistance] = useState(0);
  const [feedback, setFeedback] = useState<'good' | 'bad' | null>(null);

  const responseTimesRef = useRef<number[]>([]);
  const shownAtRef = useRef<number>(performance.now());
  const finishedRef = useRef(false);

  const statsRef = useRef({ score, correct, wrong, distance });
  statsRef.current = { score, correct, wrong, distance };

  const handleTimeUp = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const s = statsRef.current;
    const total = s.correct + s.wrong;
    const acc = total > 0 ? s.correct / total : 1;
    const avgMs =
      responseTimesRef.current.length > 0
        ? responseTimesRef.current.reduce((a, b) => a + b, 0) / responseTimesRef.current.length
        : undefined;
    onFinish({
      score: s.score,
      accuracy: acc,
      levelReached: Math.max(1, Math.floor(s.distance / 3) + 1),
      avgResponseMs: avgMs,
      mistakes: s.wrong,
      summary: `Paddled ${s.distance} river lengths with ${s.correct} spot-on matches!`,
      metrics: [
        { label: 'Correct', value: `${s.correct}` },
        { label: 'Mistakes', value: `${s.wrong}` },
        { label: 'Upstream Distance', value: `${s.distance}m` },
      ],
    });
  }, [onFinish]);

  const timeLeft = useGameTimer(DURATION, handleTimeUp, started);

  const beginRound = () => {
    sound.click();
    const { group, matchId: mId } = makeNextGroup(prevGroup, groupSize);
    setCurGroup(group);
    setMatchId(mId);
    setStarted(true);
    shownAtRef.current = performance.now();
  };

  const handlePick = useCallback(
    (animalId: string) => {
      if (!started || finishedRef.current) return;
      const rt = performance.now() - shownAtRef.current;
      responseTimesRef.current.push(rt);

      if (animalId === matchId) {
        sound.correct();
        const nextStreak = streak + 1;
        const mult = Math.min(3, 1 + Math.floor(nextStreak / 4) * 0.5);
        setScore((s) => s + Math.round(65 * mult));
        setCorrect((c) => c + 1);
        setStreak(nextStreak);
        setDistance((d) => d + 10);
        setFeedback('good');
      } else {
        sound.wrong();
        setWrong((w) => w + 1);
        setStreak(0);
        setDistance((d) => Math.max(0, d - 5));
        setFeedback('bad');
      }

      const next = makeNextGroup(curGroup, groupSize);
      setPrevGroup(curGroup);
      setCurGroup(next.group);
      setMatchId(next.matchId);
      shownAtRef.current = performance.now();
    },
    [started, matchId, streak, curGroup, groupSize]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!started) {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          beginRound();
        }
        return;
      }
      if (e.key >= '1' && e.key <= String(groupSize)) {
        const idx = Number(e.key) - 1;
        if (curGroup[idx]) handlePick(curGroup[idx].id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Time</span>
          <span className="hud-val">{timeLeft.toFixed(1)}s</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Upstream</span>
          <span className="hud-val">{distance}m</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Streak</span>
          <span className="hud-val">{streak}x</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-val" style={{ color: '#06b6d4' }}>
            {score}
          </span>
        </div>
      </div>

      <div className="game-stage" style={{ gap: 22 }}>
        {!started ? (
          <>
            <div style={{ textAlign: 'center' }}>
              <h3 style={{ margin: '0 0 6px' }}>Memorize the First River Group!</h3>
              <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                Remember these 3 animals—next turn, pick the one that repeats.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
              {prevGroup.map((a) => (
                <div
                  key={a.id}
                  style={{
                    width: 112,
                    height: 120,
                    borderRadius: 6,
                    background: '#0d1b36',
                    border: '2px solid #06b6d4',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                  }}
                >
                  <span style={{ fontSize: '2.6rem' }}>{a.emoji}</span>
                  <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{a.name}</span>
                </div>
              ))}
            </div>
            <button className="btn btn-primary" onClick={beginRound}>
              Start Paddling! (Space)
            </button>
          </>
        ) : (
          <>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.05rem', fontWeight: 700 }}>
                Which animal did you see in the PREVIOUS group?
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Click an animal or press keys 1, 2, 3
              </div>
            </div>

            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
              {curGroup.map((a, idx) => (
                <button
                  key={a.id}
                  onClick={() => handlePick(a.id)}
                  style={{
                    width: 118,
                    height: 132,
                    borderRadius: 6,
                    background: '#0d1b36',
                    border:
                      feedback === 'good'
                        ? '2px solid rgba(16,185,129,0.5)'
                        : feedback === 'bad'
                        ? '2px solid rgba(239,68,68,0.5)'
                        : '2px solid var(--border-strong)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                  }}
                >
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>[{idx + 1}]</span>
                  <span style={{ fontSize: '2.7rem' }}>{a.emoji}</span>
                  <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{a.name}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
