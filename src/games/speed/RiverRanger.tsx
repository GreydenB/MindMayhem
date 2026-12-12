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

const AnimalIllustration: React.FC<{ id: AnimalId }> = ({ id }) => {
  switch (id) {
    case 'otter':
      return (
        <svg viewBox="0 0 120 90" width="112" height="84">
          <ellipse cx="60" cy="76" rx="44" ry="7" fill="rgba(56,189,248,0.18)" />
          {/* Tail & Body */}
          <path d="M18 64 Q36 52 56 54 Q82 54 90 66 Q65 74 22 68 Z" fill="#8b5a3c" />
          {/* Head */}
          <circle cx="78" cy="40" r="19" fill="#9c6644" />
          <ellipse cx="81" cy="44" rx="13" ry="10" fill="#d4a373" />
          {/* Ears */}
          <circle cx="64" cy="26" r="5" fill="#7f4f24" />
          <circle cx="91" cy="26" r="5" fill="#7f4f24" />
          {/* Eyes & Nose */}
          <circle cx="74" cy="37" r="2.6" fill="#0f172a" />
          <circle cx="87" cy="37" r="2.6" fill="#0f172a" />
          <ellipse cx="81" cy="43" rx="4" ry="2.6" fill="#2b1d14" />
          {/* Whiskers */}
          <line x1="62" y1="44" x2="72" y2="44" stroke="#fef3c7" strokeWidth="1.2" opacity="0.7" />
          <line x1="90" y1="44" x2="100" y2="44" stroke="#fef3c7" strokeWidth="1.2" opacity="0.7" />
        </svg>
      );
    case 'beaver':
      return (
        <svg viewBox="0 0 120 90" width="112" height="84">
          <ellipse cx="60" cy="76" rx="44" ry="7" fill="rgba(56,189,248,0.18)" />
          {/* Flat crosshatched tail */}
          <ellipse cx="24" cy="60" rx="16" ry="7" transform="rotate(-14 24 60)" fill="#4a3728" />
          {/* Body */}
          <ellipse cx="62" cy="54" rx="26" ry="18" fill="#6f4e37" />
          {/* Head */}
          <circle cx="84" cy="42" r="15" fill="#7f5539" />
          <circle cx="76" cy="29" r="4.5" fill="#5c3d28" />
          <circle cx="91" cy="29" r="4.5" fill="#5c3d28" />
          {/* Buck teeth */}
          <rect x="85" y="48" width="4" height="6" rx="1" fill="#fefce8" />
          <rect x="90" y="48" width="4" height="6" rx="1" fill="#fefce8" />
          <circle cx="84" cy="39" r="2.3" fill="#0f172a" />
          <ellipse cx="93" cy="44" rx="3.5" ry="2.2" fill="#2b1d14" />
        </svg>
      );
    case 'frog':
      return (
        <svg viewBox="0 0 120 90" width="112" height="84">
          <ellipse cx="60" cy="74" rx="42" ry="8" fill="#15803d" opacity="0.55" />
          {/* Legs */}
          <ellipse cx="36" cy="64" rx="12" ry="7" fill="#16a34a" />
          <ellipse cx="84" cy="64" rx="12" ry="7" fill="#16a34a" />
          {/* Body */}
          <ellipse cx="60" cy="54" rx="26" ry="18" fill="#22c55e" />
          <ellipse cx="60" cy="59" rx="17" ry="11" fill="#bbf7d0" />
          {/* Bulging Eyes */}
          <circle cx="46" cy="34" r="9" fill="#22c55e" />
          <circle cx="74" cy="34" r="9" fill="#22c55e" />
          <circle cx="46" cy="34" r="5.5" fill="#fef08a" />
          <circle cx="74" cy="34" r="5.5" fill="#fef08a" />
          <circle cx="46" cy="34" r="2.7" fill="#0f172a" />
          <circle cx="74" cy="34" r="2.7" fill="#0f172a" />
          <path d="M44 50 Q60 56 76 50" fill="none" stroke="#14532d" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'duck':
      return (
        <svg viewBox="0 0 120 90" width="112" height="84">
          <ellipse cx="58" cy="74" rx="44" ry="7" fill="rgba(56,189,248,0.22)" />
          {/* Body */}
          <path d="M24 56 Q44 40 76 48 Q84 68 50 70 Q28 70 24 56 Z" fill="#94a3b8" />
          <path d="M24 56 Q38 48 54 55 Q46 66 28 65 Z" fill="#64748b" />
          {/* Green Mallard Head */}
          <path d="M68 48 L72 28 Q80 18 90 28 L86 48 Z" fill="#059669" />
          <circle cx="80" cy="29" r="11" fill="#059669" />
          {/* White Neck Ring */}
          <rect x="69" y="44" width="17" height="3.5" rx="1.5" fill="#f8fafc" />
          {/* Bill */}
          <path d="M88 28 L106 31 Q106 36 88 35 Z" fill="#facc15" />
          <circle cx="82" cy="27" r="2.2" fill="#0f172a" />
        </svg>
      );
    case 'turtle':
      return (
        <svg viewBox="0 0 120 90" width="112" height="84">
          <ellipse cx="60" cy="76" rx="42" ry="7" fill="rgba(56,189,248,0.18)" />
          {/* Flippers */}
          <ellipse cx="36" cy="66" rx="8" ry="5" fill="#65a30d" />
          <ellipse cx="76" cy="66" rx="8" ry="5" fill="#65a30d" />
          {/* Head */}
          <circle cx="92" cy="48" r="10" fill="#84cc16" />
          <circle cx="95" cy="46" r="2.1" fill="#0f172a" />
          {/* Shell */}
          <path d="M24 62 Q24 26 58 26 Q86 26 86 62 Z" fill="#3f6212" stroke="#a3e635" strokeWidth="2.5" />
          <polygon points="48,34 64,34 70,46 60,55 44,55 38,46" fill="#4d7c0f" stroke="#bef264" strokeWidth="1.4" />
        </svg>
      );
    case 'swan':
      return (
        <svg viewBox="0 0 120 90" width="112" height="84">
          <ellipse cx="58" cy="75" rx="44" ry="7" fill="rgba(56,189,248,0.22)" />
          {/* Plumed Body */}
          <path d="M22 52 Q42 40 72 52 Q74 68 46 69 Q24 69 22 52 Z" fill="#f8fafc" />
          <path d="M24 50 Q42 32 62 48" fill="#e2e8f0" />
          {/* Curved Neck */}
          <path d="M68 58 Q70 30 82 22 Q90 19 92 26" fill="none" stroke="#f8fafc" strokeWidth="9" strokeLinecap="round" />
          <circle cx="90" cy="25" r="6" fill="#f8fafc" />
          {/* Orange Beak & Black Mask */}
          <polygon points="94,23 106,27 94,29" fill="#f97316" />
          <circle cx="91" cy="24" r="1.8" fill="#0f172a" />
        </svg>
      );
    case 'crab':
      return (
        <svg viewBox="0 0 120 90" width="112" height="84">
          <ellipse cx="60" cy="76" rx="42" ry="7" fill="rgba(56,189,248,0.18)" />
          {/* Legs */}
          <path d="M36 56 L20 62 M36 62 L22 70 M84 56 L100 62 M84 62 L98 70" stroke="#e11d48" strokeWidth="3.2" strokeLinecap="round" />
          {/* Claws */}
          <circle cx="30" cy="30" r="9" fill="#f43f5e" />
          <circle cx="90" cy="30" r="9" fill="#f43f5e" />
          <polygon points="30,30 22,20 34,22" fill="#0f172a" />
          <polygon points="90,30 98,20 86,22" fill="#0f172a" />
          <path d="M38 46 L32 36 M82 46 L88 36" stroke="#f43f5e" strokeWidth="4" />
          {/* Shell */}
          <ellipse cx="60" cy="54" rx="25" ry="16" fill="#e11d48" />
          <circle cx="51" cy="40" r="3" fill="#fff" />
          <circle cx="69" cy="40" r="3" fill="#fff" />
          <circle cx="51" cy="40" r="1.6" fill="#0f172a" />
          <circle cx="69" cy="40" r="1.6" fill="#0f172a" />
        </svg>
      );
    case 'salmon':
    default:
      return (
        <svg viewBox="0 0 120 90" width="112" height="84">
          <ellipse cx="60" cy="75" rx="44" ry="7" fill="rgba(56,189,248,0.22)" />
          {/* Tail */}
          <polygon points="28,48 12,34 16,48 12,62" fill="#ea580c" />
          {/* Dorsal Fin */}
          <polygon points="50,34 62,22 70,35" fill="#fb923c" />
          {/* Body */}
          <path d="M24 48 Q56 26 96 48 Q56 70 24 48 Z" fill="#f97316" />
          <path d="M28 50 Q56 62 92 50 Q56 66 28 50 Z" fill="#fed7aa" />
          {/* Head & Eye */}
          <path d="M74 37 Q94 42 96 48 Q94 54 74 59 Z" fill="#059669" />
          <circle cx="86" cy="45" r="2.6" fill="#fef08a" />
          <circle cx="86" cy="45" r="1.3" fill="#0f172a" />
        </svg>
      );
  }
};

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
                    width: 158,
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
                  <AnimalIllustration id={a.id} />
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
                    width: 168,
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
                  <AnimalIllustration id={a.id} />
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
