import { Sprite } from '../../components/Sprite';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { pickRandom, shuffle, useGameTimer } from '../../utils/gameHelpers';

type AnimalId = 'otter' | 'beaver' | 'frog' | 'duck' | 'turtle' | 'swan' | 'crab' | 'salmon';

interface Animal {
  id: AnimalId;
  name: string;
}

const ANIMALS: Animal[] = [
  { id: 'otter', name: 'River Otter' },
  { id: 'beaver', name: 'Beaver' },
  { id: 'frog', name: 'Bullfrog' },
  { id: 'duck', name: 'Mallard' },
  { id: 'turtle', name: 'Pond Turtle' },
  { id: 'swan', name: 'White Swan' },
  { id: 'crab', name: 'River Crab' },
  { id: 'salmon', name: 'Sockeye' },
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
      if (e.repeat) return;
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

      <div className="game-stage river-stage">
        <div className="river-question">
          <h2>{started ? 'Who swam back?' : 'Remember these two'}</h2>
          <p>{started ? 'Pick the animal you saw in the last wave.' : 'One of them will return in the next wave.'}</p>
        </div>
        <div className="wave-change">
          {started && (
            <div className="river-pair departing" key={'last'+(correct+wrong)} aria-hidden="true">
              {prevGroup.map(animal => <span className="waterline" key={animal.id}>
                <Sprite name={'creatures/' + animal.id} size="100%" />
              </span>)}
            </div>
          )}
          <div className="river-pair" key={started ? correct + wrong : 'preview'}>
          {(started ? curGroup : prevGroup).map((animal, i) => (
            <button
              key={animal.id}
              className="swimmer"
              disabled={!started}
              onClick={() => handlePick(animal.id)}
            >
              <span className="waterline">
                <span className="ripples" />
                <Sprite name={'creatures/' + animal.id} size="100%" />
                <span className="foam" />
              </span>
              <span className="animal-name">
                {started && <kbd>{i === 0 ? '←' : '→'}</kbd>}
                {animal.name}
              </span>
            </button>
          ))}
        </div>
        </div>
        <div className="river-action">
          {!started ? (
            <button className="btn btn-primary" onClick={beginRound}>Start paddling <kbd>Space</kbd></button>
          ) : (
            <span className="distance" key={correct + wrong} data-result={feedback}>
              {feedback ? feedback === 'good' ? '+10 m' : 'Miss' : 'Start'} · {distance} m upstream
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
