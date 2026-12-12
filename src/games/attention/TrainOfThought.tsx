import React, { useCallback, useEffect, useRef, useState } from 'react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { pickRandom, useGameTimer } from '../../utils/gameHelpers';

interface Station {
  id: number;
  label: string;
  color: string;
  y: number;
}

const STATIONS: Station[] = [
  { id: 0, label: 'Red', color: '#ef4444', y: 16 },
  { id: 1, label: 'Blue', color: '#3b82f6', y: 38 },
  { id: 2, label: 'Green', color: '#10b981', y: 62 },
  { id: 3, label: 'Gold', color: '#eab308', y: 84 },
];

interface Train {
  id: number;
  targetStation: number; // 0..3
  progress: number; // 0..100 x-axis
  speed: number;
  /** Which branch locked in when passing x=28 ('top'|'bot') and x=58 (0..3) */
  branch1: 'top' | 'bot' | null;
  branch2: number | null;
}

export const TrainOfThought: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const DURATION = 50;
  // Switch A (x=28): 'top' | 'bot'
  // Switch B (x=58, y=27): 0 | 1
  // Switch C (x=58, y=73): 2 | 3
  const [swA, setSwA] = useState<'top' | 'bot'>('top');
  const [swB, setSwB] = useState<0 | 1>(0);
  const [swC, setSwC] = useState<2 | 3>(2);
  const [trains, setTrains] = useState<Train[]>([]);
  const [score, setScore] = useState(0);
  const [routedRight, setRoutedRight] = useState(0);
  const [routedWrong, setRoutedWrong] = useState(0);
  const [feedback, setFeedback] = useState<{ text: string; kind: 'good' | 'bad' } | null>(null);

  const swRef = useRef({ swA, swB, swC });
  swRef.current = { swA, swB, swC };
  const finishedRef = useRef(false);
  const statsRef = useRef({ score, routedRight, routedWrong });
  statsRef.current = { score, routedRight, routedWrong };

  const handleExpire = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const s = statsRef.current;
    const total = s.routedRight + s.routedWrong;
    onFinish({
      score: s.score,
      accuracy: total > 0 ? s.routedRight / total : 1,
      levelReached: Math.max(1, Math.floor(s.routedRight / 4) + 1),
      mistakes: s.routedWrong,
      summary: `Safely routed ${s.routedRight} of ${total} express trains to matching stations!`,
      metrics: [
        { label: 'Correctly Routed', value: `${s.routedRight}` },
        { label: 'Misrouted', value: `${s.routedWrong}` },
      ],
    });
  }, [onFinish]);

  const timeLeft = useGameTimer(DURATION, handleExpire, true);

  // Spawn trains & animate smoothly
  useEffect(() => {
    let nextId = 1;
    const spawnTrain = () => {
      const target = pickRandom([0, 1, 2, 3]);
      setTrains((prev) => [
        ...prev,
        {
          id: nextId++,
          targetStation: target,
          progress: 6,
          speed:
            0.24 +
            (initialTier - 1) * 0.022 +
            Math.min(0.14, statsRef.current.routedRight * 0.008),
          branch1: null,
          branch2: null,
        },
      ]);
    };

    spawnTrain();
    const spawnInterval = Math.max(1950, 3400 - (initialTier - 1) * 155);
    const spawner = window.setInterval(spawnTrain, spawnInterval);

    let raf = 0;
    const tick = () => {
      const { swA: a, swB: b, swC: c } = swRef.current;
      setTrains((prev) => {
        const surviving: Train[] = [];
        for (const t of prev) {
          const np = t.progress + t.speed;
          let b1 = t.branch1;
          let b2 = t.branch2;

          if (b1 === null && np >= 28) b1 = a;
          if (b2 === null && np >= 58) b2 = b1 === 'top' ? b : c;

          if (np >= 88) {
            const arrived = b2 ?? 0;
            if (arrived === t.targetStation) {
              sound.correct();
              setRoutedRight((r) => r + 1);
              setScore((sc) => sc + 100);
              setFeedback({ text: `${STATIONS[t.targetStation].label} train arrived safely! +100`, kind: 'good' });
            } else {
              sound.wrong();
              setRoutedWrong((w) => w + 1);
              setFeedback({ text: `${STATIONS[t.targetStation].label} train missed its station!`, kind: 'bad' });
            }
            continue;
          }
          surviving.push({ ...t, progress: np, branch1: b1, branch2: b2 });
        }
        return surviving;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      window.clearInterval(spawner);
      cancelAnimationFrame(raf);
    };
  }, [initialTier]);

  const toggleA = () => {
    sound.click();
    setSwA((s) => (s === 'top' ? 'bot' : 'top'));
  };
  const toggleB = () => {
    sound.click();
    setSwB((s) => (s === 0 ? 1 : 0));
  };
  const toggleC = () => {
    sound.click();
    setSwC((s) => (s === 2 ? 3 : 2));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '1') toggleA();
      else if (e.key === '2') toggleB();
      else if (e.key === '3') toggleC();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [initialTier]);

  const trainY = (t: Train): number => {
    const x = t.progress;
    if (x < 28) return 50;
    const b1Y = t.branch1 === 'bot' ? 73 : 27;
    if (x < 58) {
      const frac = (x - 28) / 30;
      return 50 + (b1Y - 50) * frac;
    }
    const endY = STATIONS[t.branch2 ?? (t.branch1 === 'bot' ? 2 : 0)].y;
    const frac = Math.min(1, (x - 58) / 30);
    return b1Y + (endY - b1Y) * frac;
  };

  return (
    <div>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Time</span>
          <span className="hud-val">{timeLeft.toFixed(1)}s</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Routed</span>
          <span className="hud-val">
            {routedRight} / {routedRight + routedWrong}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-val" style={{ color: '#f59e0b' }}>
            {score}
          </span>
        </div>
      </div>

      <div className="game-stage" style={{ gap: 14 }}>
        <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)', textAlign: 'center' }}>
          Click junction switches (or press keys <strong>1, 2, 3</strong>) to guide each train to
          its matching colored station!
        </div>

        <svg
          viewBox="0 0 100 100"
          style={{
            width: '100%',
            maxWidth: 560,
            height: 290,
            background: '#091224',
            borderRadius: 6,
            border: '2px solid rgba(245,158,11,0.28)',
          }}
        >
          {/* Base Track Lines */}
          <line x1={6} y1={50} x2={28} y2={50} stroke="#475569" strokeWidth={2.5} />
          <line x1={28} y1={50} x2={58} y2={27} stroke={swA === 'top' ? '#fde047' : '#334155'} strokeWidth={swA === 'top' ? 3 : 2} />
          <line x1={28} y1={50} x2={58} y2={73} stroke={swA === 'bot' ? '#fde047' : '#334155'} strokeWidth={swA === 'bot' ? 3 : 2} />

          <line x1={58} y1={27} x2={88} y2={16} stroke={swB === 0 ? '#fde047' : '#334155'} strokeWidth={swB === 0 ? 3 : 2} />
          <line x1={58} y1={27} x2={88} y2={38} stroke={swB === 1 ? '#fde047' : '#334155'} strokeWidth={swB === 1 ? 3 : 2} />
          <line x1={58} y1={73} x2={88} y2={62} stroke={swC === 2 ? '#fde047' : '#334155'} strokeWidth={swC === 2 ? 3 : 2} />
          <line x1={58} y1={73} x2={88} y2={84} stroke={swC === 3 ? '#fde047' : '#334155'} strokeWidth={swC === 3 ? 3 : 2} />

          {/* Tunnel Entry */}
          <rect x={2} y={44} width={7} height={12} rx={2} fill="#1e293b" stroke="#94a3b8" strokeWidth={0.8} />

          {/* Stations */}
          {STATIONS.map((st) => (
            <g key={st.id}>
              <rect
                x={87}
                y={st.y - 6.5}
                width={11}
                height={13}
                rx={2.5}
                fill={st.color}
                stroke="#fff"
                strokeWidth={0.7}
              />
              <text
                x={92.5}
                y={st.y + 1.4}
                textAnchor="middle"
                fontSize="3.4"
                fontWeight={900}
                fill="#0f172a"
              >
                {st.label}
              </text>
            </g>
          ))}

          {/* Moving Trains */}
          {trains.map((t) => {
            const y = trainY(t);
            const st = STATIONS[t.targetStation];
            return (
              <g key={t.id} transform={`translate(${t.progress}, ${y})`}>
                <rect
                  x={-4.5}
                  y={-3.4}
                  width={9}
                  height={6.8}
                  rx={2}
                  fill={st.color}
                  stroke="#ffffff"
                  strokeWidth={0.9}
                />
                <circle cx={2.2} cy={0} r={1} fill="#fef08a" />
              </g>
            );
          })}

          {/* Interactive Junction Switches */}
          <g onClick={toggleA} style={{ cursor: 'pointer' }}>
            <circle cx={28} cy={50} r={6} fill="#1e293b" stroke="#f59e0b" strokeWidth={1.3} />
            <text x={28} y={51.5} textAnchor="middle" fontSize="4" fontWeight={900} fill="#fde047">
              1:{swA === 'top' ? '↗' : '↘'}
            </text>
          </g>
          <g onClick={toggleB} style={{ cursor: 'pointer' }}>
            <circle cx={58} cy={27} r={6} fill="#1e293b" stroke="#f59e0b" strokeWidth={1.3} />
            <text x={58} y={28.5} textAnchor="middle" fontSize="4" fontWeight={900} fill="#fde047">
              2:{swB === 0 ? '↗' : '↘'}
            </text>
          </g>
          <g onClick={toggleC} style={{ cursor: 'pointer' }}>
            <circle cx={58} cy={73} r={6} fill="#1e293b" stroke="#f59e0b" strokeWidth={1.3} />
            <text x={58} y={74.5} textAnchor="middle" fontSize="4" fontWeight={900} fill="#fde047">
              3:{swC === 2 ? '↗' : '↘'}
            </text>
          </g>
        </svg>

        {feedback && <div className={`feedback-banner feedback-${feedback.kind}`}>{feedback.text}</div>}
      </div>
    </div>
  );
};
