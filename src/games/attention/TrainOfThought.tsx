import { Depot, SteamTrain } from '../../components/Models';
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
    let running: Train[] = [];
    const spawnTrain = () => {
      running.push({
        id: nextId++,
        targetStation: pickRandom([0,1,2,3]),
        progress:6,
        speed:0.24 + (initialTier-1)*0.022 + Math.min(0.14, statsRef.current.routedRight*0.008),
        branch1:null, branch2:null,
      });
    };
    spawnTrain();
    const spawnInterval = Math.max(1950, 3400 - (initialTier - 1) * 155);
    const spawner = window.setInterval(spawnTrain, spawnInterval);

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const step = Math.max(0, Math.min(3, (now-last)*.06));
      last = now;
      const { swA: a, swB: b, swC: c } = swRef.current;
      {
        const surviving: Train[] = [];
        for (const t of running) {
          const np = t.progress + t.speed * step;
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
        running = surviving;
        setTrains(surviving);
      }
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

  // The rails and engines share a cubic curve with horizontal tangents at both switches.
  const tracks: [number,number,number,number,boolean][] = [
    [6,50,28,50,true], [28,50,58,27,swA==='top'], [28,50,58,73,swA==='bot'],
    [58,27,88,16,swB===0], [58,27,88,38,swB===1],
    [58,73,88,62,swC===2], [58,73,88,84,swC===3],
  ];
  const trackPath = (a:number,b:number,c:number,d:number) =>
    `M${a*1.6} ${b} C${(2*a+c)*1.6/3} ${b} ${(a+2*c)*1.6/3} ${d} ${c*1.6} ${d}`;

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

      <div className="game-stage" style={{ gap: 16 }}>
        <div className="cue">Tap a switch or press 1–3 to match the train to its station.</div>
        <svg className="rail-yard" viewBox="0 0 160 100">
          <rect width="160" height="100" rx="9" fill="#8bd2a1" />
          <path d="M0 20L70 0H145L0 68ZM25 100L160 39V85L119 100Z" fill="#bce797" opacity=".38"/>
          <path d="M-1 70Q34 75 30 103" stroke="#70bfcd" strokeWidth="12" fill="none"/>
          {[[9,17],[17,22],[23,15],[35,27],[40,30],[61,11],[69,15],[79,50],[85,53],[109,10],[46,86],[54,91],[120,90],[132,94],[151,5],[9,91]].map(([x,y],i) =>
            <g key={i} transform={`translate(${x} ${y}) scale(${.6+(i%3)*.2})`}>
              <path d="M0 0L8 2 5 4 -3 1Z" fill="#427f8044" />
              <path d="M0 -10L-4 -1 0 1 4 -1Z" fill="#399876"/>
              <path d="M0 -10V1L4 -1Z" fill="#267976"/>
            </g>)}
          {tracks.map(([a,b,c,d,active],i) => <g key={i} fill="none">
            <path d={trackPath(a,b,c,d)} stroke="#4d6a69" strokeWidth="6" strokeDasharray="1 1.6"/>
            <path d={trackPath(a,b,c,d)} stroke="#324458" strokeWidth="4.4"/>
            <path d={trackPath(a,b,c,d)} stroke={active ? '#ffdf78' : '#84ac98'} strokeWidth="2.5"/>
          </g>)}
          <path d="M2 56V46Q9 34 16 46V56Z" fill="#375975" stroke="#688990" strokeWidth="3"/>
          {STATIONS.map(st => <g key={st.id} transform={`translate(144 ${st.y})`}>
            <g transform="scale(.77)"><Depot color={st.color} /></g>
            <rect x="-9" y="4" width="18" height="5.6" rx="2" fill="#243b53"/>
            <text textAnchor="middle" fill="white" y="8.4" fontSize="4.3" fontWeight="700">{st.label}</text>
          </g>)}
          {trains.map(t => {
            const [a,b,c,d] = tracks[t.progress < 28 ? 0 : t.progress < 58 ? (t.branch1==='top' ? 1 : 2) : 3+(t.branch2 ?? 0)];
            const u = (t.progress-a)/(c-a);
            const y = b + (d-b)*u*u*(3-2*u);
            const angle = Math.atan2((d-b)*6*u*(1-u),(c-a)*1.6)*180/Math.PI;
            return <g pointerEvents="none" key={t.id} transform={`translate(${t.progress*1.6} ${y}) rotate(${angle}) scale(.78)`}>
              <SteamTrain color={STATIONS[t.targetStation].color}/>
            </g>;
          })}
          {[toggleA,toggleB,toggleC].map((toggle,i) => {
            const up = [swA==='top',swB===0,swC===2][i];
            return <g key={i} role="button" tabIndex={0} aria-label={`Switch ${i+1}, heading ${up?'up':'down'}`}
              onClick={toggle} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle();}}}
              className="junction" transform={`translate(${[44.8,92.8,92.8][i]} ${[50,27,73][i]})`}>
              <circle r="10" fill="transparent" />
              <circle r="7" cy="1" fill="#224451"/>
              <circle r="6.6" fill="#294563" stroke="#ffde88" strokeWidth="1"/>
              <text x="-2.5" y="2" fill="white" fontSize="5.6" textAnchor="middle" fontWeight="800">{i+1}</text>
              <path d="M0 0H5M2 -2L5 0 2 2" transform={`rotate(${up?-42:42} 2 0)`} stroke="#ffe393" fill="none" strokeWidth="1.2"/>
            </g>;
          })}
        </svg>
        <div className="rail-controls">
          {[toggleA,toggleB,toggleC].map((toggle,i) =>
            <button key={i} className="btn" onClick={toggle}>
              {i+1} {[swA==='top',swB===0,swC===2][i] ? '↗' : '↘'}
            </button>)}
        </div>
        {feedback && <div className={`feedback-banner feedback-${feedback.kind}`}>{feedback.text}</div>}
      </div>
    </div>
  );
};
