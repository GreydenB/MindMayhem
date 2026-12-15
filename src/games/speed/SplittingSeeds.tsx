import { Sprite } from '../../components/Sprite';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { randInt, useGameTimer } from '../../utils/gameHelpers';

interface Seed {
  x: number; // -100..100
  y: number; // -100..100
}

function generateSeeds(round: number): Seed[] {
  const count = Math.min(28, 8 + round * 2);
  // Pick a true hidden splitting angle so an exact 50/50 split always exists!
  const trueAngle = Math.random() * Math.PI;
  const nx = Math.cos(trueAngle);
  const ny = Math.sin(trueAngle);

  const seeds: Seed[] = [];
  let left = 0;
  let right = 0;
  const targetHalf = count / 2;

  let guard = 0;
  while (seeds.length < count && guard < 600) {
    guard++;
    const r = 18 + Math.sqrt(Math.random()) * 72;
    const a = Math.random() * Math.PI * 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    const dot = x * nx + y * ny;
    if (Math.abs(dot) < 12) continue; // keep clear of dividing line
    if (seeds.some((s) => Math.hypot(s.x - x, s.y - y) < 13)) continue;

    if (dot > 0 && left < targetHalf) {
      left++;
      seeds.push({ x, y });
    } else if (dot < 0 && right < targetHalf) {
      right++;
      seeds.push({ x, y });
    }
  }
  return seeds;
}

export const SplittingSeeds: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const DURATION = 45;
  const [round, setRound] = useState(initialTier);
  const [seeds, setSeeds] = useState<Seed[]>(() => generateSeeds(initialTier));
  const [angle, setAngle] = useState(0); // radians of stick
  const [score, setScore] = useState(0);
  const [perfects, setPerfects] = useState(0);
  const [splits, setSplits] = useState(0);
  const [accuracySum, setAccuracySum] = useState(0);
  const [feedback, setFeedback] = useState<{ text: string; kind: 'good' | 'bad' | 'info' } | null>(
    null
  );

  const svgRef = useRef<SVGSVGElement | null>(null);
  const finishedRef = useRef(false);
  const statsRef = useRef({ score, perfects, splits, accuracySum, round });
  statsRef.current = { score, perfects, splits, accuracySum, round };

  const handleExpire = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const s = statsRef.current;
    const avgAcc = s.splits > 0 ? s.accuracySum / s.splits : 1;
    onFinish({
      score: s.score,
      accuracy: avgAcc,
      levelReached: s.round,
      summary: `Split ${s.splits} seed clusters with ${s.perfects} exact 50/50 cuts!`,
      metrics: [
        { label: 'Clusters Split', value: `${s.splits}` },
        { label: 'Exact 50/50 Cuts', value: `${s.perfects}` },
      ],
    });
  }, [onFinish]);

  const timeLeft = useGameTimer(DURATION, handleExpire, true);

  const lockSplit = useCallback(() => {
    if (finishedRef.current) return;
    // Stick direction is (cos(angle), sin(angle)), normal is (-sin(angle), cos(angle))
    const nx = -Math.sin(angle);
    const ny = Math.cos(angle);
    let sideA = 0;
    let sideB = 0;
    for (const s of seeds) {
      if (s.x * nx + s.y * ny >= 0) sideA++;
      else sideB++;
    }
    const diff = Math.abs(sideA - sideB);
    const roundAcc = Math.max(0, 1 - diff / Math.max(2, seeds.length));
    const pts = diff === 0 ? 150 : diff <= 2 ? 95 : Math.max(20, 60 - diff * 8);

    if (diff === 0) {
      sound.correct();
      setPerfects((p) => p + 1);
      setFeedback({ text: `Exact 50/50 split (${sideA} vs ${sideB})! +${pts}`, kind: 'good' });
    } else if (diff <= 2) {
      sound.click();
      setFeedback({ text: `Close (${sideA} vs ${sideB})! +${pts}`, kind: 'info' });
    } else {
      sound.wrong();
      setFeedback({ text: `Uneven (${sideA} vs ${sideB})! +${pts}`, kind: 'bad' });
    }

    const nextR = round + 1;
    setScore((sc) => sc + pts);
    setSplits((sp) => sp + 1);
    setAccuracySum((sum) => sum + roundAcc);
    setRound(nextR);
    setSeeds(generateSeeds(nextR));
  }, [angle, seeds, round]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        setAngle((a) => a - 0.1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        setAngle((a) => a + 0.1);
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        lockSplit();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lockSplit]);

  const updateAngleFromPointer = (clientX: number, clientY: number) => {
    const el = svgRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    setAngle(Math.atan2(clientY - cy, clientX - cx));
  };

  const x1 = Math.cos(angle) * 105;
  const y1 = Math.sin(angle) * 105;

  return (
    <div>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Time</span>
          <span className="hud-val">{timeLeft.toFixed(1)}s</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Seeds</span>
          <span className="hud-val">{seeds.length}</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Exact Splits</span>
          <span className="hud-val" style={{ color: '#10b981' }}>
            {perfects}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-val" style={{ color: '#06b6d4' }}>
            {score}
          </span>
        </div>
      </div>

      <div className="game-stage" style={{ gap: 14 }}>
        <div className="cue">Turn the twig to give each bird the same number of seeds.</div>

        <div className="seed-game">
          <Sprite name="wildlife/bluebird" size="100%" />
          <svg
            ref={svgRef}
            viewBox="-115 -115 230 230"
            onMouseMove={(e) => updateAngleFromPointer(e.clientX, e.clientY)}
            onTouchMove={(e) => {
              if (e.touches[0]) {
                updateAngleFromPointer(e.touches[0].clientX, e.touches[0].clientY);
              }
            }}
            onClick={lockSplit}
            style={{
              width: '100%',
              height: 'auto',
              cursor: 'crosshair',
              touchAction: 'none',
            }}
          >
            <circle
              cx={0}
              cy={0}
              r={104}
              fill="#21676a"
              stroke="#9de0c2"
              strokeWidth={3}
            />
            {seeds.map((s, idx) => (
              <image
                key={idx}
                href="/mini/wildlife/seed.webp"
                x={s.x - 5}
                y={s.y - 5}
                width={10}
                height={10}
                transform={`rotate(${(idx * 37) % 180} ${s.x} ${s.y})`}
              />
            ))}
            <line
              x1={-x1}
              y1={-y1}
              x2={x1}
              y2={y1}
              stroke="#ffaf72"
              strokeWidth={4}
              strokeLinecap="round"
            />
            <g transform={`rotate(${angle * 180/Math.PI})`}>
              <path d="M66 0L79 -13M-78 0l-10 6" stroke="#ffaf72" strokeWidth="3" strokeLinecap="round" />
              <path d="M79 -13Q79 -24 94 -22Q90 -11 79 -13" fill="#bbf497" />
              <circle r="3.8" fill="#fff4cc" />
            </g>
          </svg>
          <Sprite name="wildlife/canary" size="100%" />
        </div>

        {feedback && <div className={`feedback-banner feedback-${feedback.kind}`}>{feedback.text}</div>}

        <button className="btn btn-primary" onClick={lockSplit}>
          Split seeds · Space
        </button>
      </div>
    </div>
  );
};
