import { Sprite } from '../../components/Sprite';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { pickRandom, shuffle, useGameTimer } from '../../utils/gameHelpers';

type AnimalId = 'otter' | 'beaver' | 'frog' | 'duck' | 'turtle' | 'swan' | 'crab' | 'salmon';

interface Animal {
  id: AnimalId;
  name: string;
  accent: string;
}

const ANIMALS: Animal[] = [
  { id: 'otter', name: 'River Otter', accent: '#c08457' },
  { id: 'beaver', name: 'Beaver', accent: '#9a6b4c' },
  { id: 'frog', name: 'Bullfrog', accent: '#4ade80' },
  { id: 'duck', name: 'Mallard', accent: '#34d399' },
  { id: 'turtle', name: 'Pond Turtle', accent: '#84cc16' },
  { id: 'swan', name: 'White Swan', accent: '#e2e8f0' },
  { id: 'crab', name: 'River Crab', accent: '#fb7185' },
  { id: 'salmon', name: 'Sockeye', accent: '#f97316' },
];

function makeInitialPair(): Animal[] {
  return shuffle(ANIMALS).slice(0, 2);
}

function makeNextPair(prevPair: Animal[]): { group: Animal[]; matchId: AnimalId } {
  const carry = pickRandom(prevPair);
  const pool = ANIMALS.filter((a) => !prevPair.some((p) => p.id === a.id));
  const fresh = pickRandom(pool);
  return {
    group: shuffle([carry, fresh]),
    matchId: carry.id,
  };
}

export const RiverRanger: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const DURATION = 45;
  const [started, setStarted] = useState(false);
  const [prevGroup, setPrevGroup] = useState<Animal[]>(() => makeInitialPair());
  const [curGroup, setCurGroup] = useState<Animal[]>([]);
  const [matchId, setMatchId] = useState<AnimalId>('otter');
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [streak, setStreak] = useState(0);
  const [distance, setDistance] = useState(0);
  const [lastSpeedTag, setLastSpeedTag] = useState<string | null>(null);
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
      levelReached: Math.max(1, Math.floor(s.distance / 30) + 1),
      avgResponseMs: avgMs,
      mistakes: s.wrong,
      summary: `Paddled ${s.distance}m upstream with ${s.correct} rapid matches${
        avgMs ? ` (${Math.round(avgMs)}ms avg)` : ''
      }!`,
      metrics: [
        { label: 'Correct', value: `${s.correct}` },
        { label: 'Mistakes', value: `${s.wrong}` },
        { label: 'Avg Speed', value: avgMs ? `${Math.round(avgMs)} ms` : '—' },
      ],
    });
  }, [onFinish]);

  const timeLeft = useGameTimer(DURATION, handleTimeUp, started);

  const beginRound = () => {
    sound.click();
    const { group, matchId: mId } = makeNextPair(prevGroup);
    setCurGroup(group);
    setMatchId(mId);
    setStarted(true);
    shownAtRef.current = performance.now();
  };

  const handlePick = useCallback(
    (animalId: AnimalId) => {
      if (!started || finishedRef.current) return;
      const rt = performance.now() - shownAtRef.current;
      responseTimesRef.current.push(rt);

      if (animalId === matchId) {
        sound.correct();
        const nextStreak = streak + 1;
        // Speed-driven points: super fast (<450ms) earns max speed bonus; slower earns less
        const speedPts = Math.round(Math.max(35, Math.min(140, 165 - rt * 0.09)));
        const mult = Math.min(2.5, 1 + Math.floor(nextStreak / 5) * 0.25 + (initialTier - 1) * 0.05);
        const pts = Math.round(speedPts * mult);
        setScore((s) => s + pts);
        setCorrect((c) => c + 1);
        setStreak(nextStreak);
        setDistance((d) => d + 10);
        setLastSpeedTag(`${Math.round(rt)}ms • +${pts}`);
        setFeedback('good');
      } else {
        sound.wrong();
        setWrong((w) => w + 1);
        setStreak(0);
        setDistance((d) => Math.max(0, d - 5));
        setLastSpeedTag('Miss');
        setFeedback('bad');
      }

      const next = makeNextPair(curGroup);
      setPrevGroup(curGroup);
      setCurGroup(next.group);
      setMatchId(next.matchId);
      shownAtRef.current = performance.now();
    },
    [started, matchId, streak, curGroup, initialTier]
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
      if (e.key === '1' || e.key === 'ArrowLeft') {
        e.preventDefault();
        if (curGroup[0]) handlePick(curGroup[0].id);
      } else if (e.key === '2' || e.key === 'ArrowRight') {
        e.preventDefault();
        if (curGroup[1]) handlePick(curGroup[1].id);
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
          <span className="hud-label">Last Pace</span>
          <span className="hud-val" style={{ color: '#38bdf8' }}>
            {lastSpeedTag ?? '—'}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Streak</span>
          <span className="hud-val">{streak}x</span>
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
            <div style={{ textAlign: 'center' }}>
              <h3 style={{ margin: '0 0 6px' }}>Remember These Two River Animals</h3>
              <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                Only 2 animals appear each wave. Faster picks earn higher speed points!
              </p>
            </div>
            <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', justifyContent: 'center' }}>
              {prevGroup.map((a) => (
                <div
                  key={a.id}
                  style={{
                    width: 'min(168px, 38vw)',
                    height: 146,
                    borderRadius: 6,
                    background: 'linear-gradient(180deg, #0e2444, #09172c)',
                    border: `2px solid ${a.accent}`,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 4,
                  }}
                >
                  <Sprite name={'creatures/' + a.id} size={94} />
                  <span style={{ fontWeight: 700, fontSize: '0.88rem', color: '#f8fafc' }}>
                    {a.name}
                  </span>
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
                Which animal appeared in the PREVIOUS wave?
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Click fast or press <strong>1 / ←</strong> and <strong>2 / →</strong>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', justifyContent: 'center' }}>
              {curGroup.map((a, idx) => (
                <button
                  key={a.id}
                  onClick={() => handlePick(a.id)}
                  style={{
                    width: 'min(168px, 38vw)',
                    height: 158,
                    borderRadius: 6,
                    background: 'linear-gradient(180deg, #0e2444, #09172c)',
                    border:
                      feedback === 'good'
                        ? '2px solid rgba(34,197,94,0.55)'
                        : feedback === 'bad'
                        ? '2px solid rgba(239,68,68,0.55)'
                        : '2px solid #2b3f63',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 4,
                  }}
                >
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
                    [{idx === 0 ? '1 / ←' : '2 / →'}]
                  </span>
                  <Sprite name={'creatures/' + a.id} size={94} />
                  <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#f8fafc' }}>
                    {a.name}
                  </span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
