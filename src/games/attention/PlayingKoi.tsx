import React, { useEffect, useRef, useState } from 'react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { randInt } from '../../utils/gameHelpers';

interface Fish {
  id: number;
  x: number; // 12..88
  y: number; // 12..88
  vx: number;
  vy: number;
  color: string;
  isCatfish: boolean;
  fed: boolean;
}

const KOI_COLORS = ['#f97316', '#fb7185', '#facc15', '#38bdf8', '#c084fc', '#4ade80', '#f43f5e'];

function spawnPond(round: number, tier: number): Fish[] {
  const numKoi = Math.min(9, 3 + round + Math.floor((tier - 1) / 3));
  const numCatfish = round + tier >= 4 ? 2 : round >= 2 ? 1 : 0;
  const list: Fish[] = [];

  for (let i = 0; i < numKoi + numCatfish; i++) {
    const isCatfish = i >= numKoi;
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.24 + Math.random() * 0.16 + round * 0.03 + (tier - 1) * 0.025;
    list.push({
      id: i,
      x: randInt(16, 84),
      y: randInt(16, 84),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      color: isCatfish ? '#475569' : KOI_COLORS[i % KOI_COLORS.length],
      isCatfish,
      fed: false,
    });
  }
  return list;
}

export const PlayingKoi: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const TOTAL_PONDS = 4;
  const PACE_MS = Math.max(650, 950 - (initialTier - 1) * 30);

  const [round, setRound] = useState(1);
  const [fishes, setFishes] = useState<Fish[]>(() => spawnPond(1, initialTier));
  const [paceReadyAt, setPaceReadyAt] = useState(0);
  const [paceProgress, setPaceProgress] = useState(1);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [totalFed, setTotalFed] = useState(0);
  const [feedback, setFeedback] = useState<{ text: string; kind: 'good' | 'bad' | 'info' } | null>(
    null
  );

  const paceReadyRef = useRef(0);
  paceReadyRef.current = paceReadyAt;

  // Swim physics loop
  useEffect(() => {
    let raf = 0;
    const step = () => {
      const now = performance.now();
      const rem = paceReadyRef.current - now;
      setPaceProgress(rem <= 0 ? 1 : Math.max(0, 1 - rem / PACE_MS));

      setFishes((prev) =>
        prev.map((f) => {
          let nx = f.x + f.vx;
          let ny = f.y + f.vy;
          let vx = f.vx;
          let vy = f.vy;
          if (nx < 10 || nx > 90) {
            vx = -vx;
            nx = Math.max(10, Math.min(90, nx));
          }
          if (ny < 10 || ny > 90) {
            vy = -vy;
            ny = Math.max(10, Math.min(90, ny));
          }
          return { ...f, x: nx, y: ny, vx, vy };
        })
      );
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  const nextPondOrFinish = (nextScore: number, nextMistakes: number, nextTotalFed: number) => {
    if (round >= TOTAL_PONDS) {
      const totalClicks = nextTotalFed + nextMistakes;
      onFinish({
        score: nextScore,
        accuracy: totalClicks > 0 ? nextTotalFed / totalClicks : 1,
        levelReached: TOTAL_PONDS,
        mistakes: nextMistakes,
        summary: `Fed ${nextTotalFed} koi across ${TOTAL_PONDS} lively ponds!`,
        metrics: [
          { label: 'Koi Fed', value: `${nextTotalFed}` },
          { label: 'Mistakes / Pace Errors', value: `${nextMistakes}` },
        ],
      });
    } else {
      window.setTimeout(() => {
        const nr = round + 1;
        setRound(nr);
        setFishes(spawnPond(nr, initialTier));
        setPaceReadyAt(0);
        setFeedback(null);
      }, 850);
    }
  };

  const handleFeed = (fishId: number) => {
    const now = performance.now();
    if (now < paceReadyAt) {
      sound.wrong();
      setMistakes((m) => m + 1);
      setPaceReadyAt(now + 1200); // Penalty delay!
      setFeedback({ text: 'Too fast! Wait for the orange pace ring to turn ready.', kind: 'bad' });
      return;
    }

    const fish = fishes.find((f) => f.id === fishId);
    if (!fish) return;

    if (fish.isCatfish) {
      sound.wrong();
      setMistakes((m) => m + 1);
      setScore((s) => Math.max(0, s - 40));
      setFeedback({ text: 'Oops! Never feed the dark bottom-feeder catfish!', kind: 'bad' });
      return;
    }

    if (fish.fed) {
      sound.wrong();
      const nextMistakes = mistakes + 1;
      setMistakes(nextMistakes);
      setFeedback({ text: 'Already fed that koi! Moving to next pond...', kind: 'bad' });
      nextPondOrFinish(score, nextMistakes, totalFed);
      return;
    }

    sound.correct();
    const nextFishes = fishes.map((f) => (f.id === fishId ? { ...f, fed: true } : f));
    const nextFed = totalFed + 1;
    const nextScore = score + 65 + round * 10;
    setFishes(nextFishes);
    setTotalFed(nextFed);
    setScore(nextScore);
    setPaceReadyAt(now + PACE_MS);

    const remainingKoi = nextFishes.filter((f) => !f.isCatfish && !f.fed).length;
    if (remainingKoi === 0) {
      const clearBonus = 100;
      setScore(nextScore + clearBonus);
      setFeedback({ text: `Pond ${round} all fed! (+${clearBonus} bonus)`, kind: 'good' });
      nextPondOrFinish(nextScore + clearBonus, mistakes, nextFed);
    } else {
      setFeedback({ text: `${remainingKoi} hungry koi remaining!`, kind: 'info' });
    }
  };

  const koiTotal = fishes.filter((f) => !f.isCatfish).length;
  const koiFedCount = fishes.filter((f) => !f.isCatfish && f.fed).length;

  return (
    <div>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Pond</span>
          <span className="hud-val">
            {round} / {TOTAL_PONDS}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Koi Fed</span>
          <span className="hud-val">
            {koiFedCount} / {koiTotal}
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
          Click each colorful koi <strong>once</strong> when the pace ring is green. Avoid dark
          catfish!
        </div>

        <svg
          viewBox="0 0 100 100"
          style={{
            width: '100%',
            maxWidth: 480,
            height: 310,
            borderRadius: 6,
            background: 'radial-gradient(circle, #0c4a6e, #082f49)',
            border: '2px solid rgba(56,189,248,0.35)',
            cursor: 'pointer',
          }}
        >
          {fishes.map((f) => {
            const angleDeg = (Math.atan2(f.vy, f.vx) * 180) / Math.PI;
            return (
              <g
                key={f.id}
                transform={`translate(${f.x}, ${f.y}) rotate(${angleDeg})`}
                onClick={() => handleFeed(f.id)}
                style={{ cursor: 'pointer' }}
              >
                {/* Invisible wider tap hitbox */}
                <circle cx={0} cy={0} r={8.5} fill="transparent" />
                {/* Tail */}
                <polygon points="-7,0 -11,-3.5 -11,3.5" fill={f.color} opacity={0.85} />
                {/* Body */}
                <ellipse
                  cx={0}
                  cy={0}
                  rx={6.2}
                  ry={3.1}
                  fill={f.color}
                  stroke={f.fed ? '#10b981' : '#ffffff'}
                  strokeWidth={f.fed ? 0.9 : 0.4}
                />
                {/* Eye */}
                <circle cx={3.6} cy={-1} r={0.65} fill="#0f172a" />
                {f.isCatfish && (
                  <line x1={5} y1={-2.5} x2={7.5} y2={-4} stroke="#94a3b8" strokeWidth={0.5} />
                )}
              </g>
            );
          })}
        </svg>

        {/* Pace Ring Indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              border: `4px solid ${paceProgress >= 1 ? '#10b981' : '#f97316'}`,
              background: paceProgress >= 1 ? 'rgba(16,185,129,0.22)' : 'rgba(249,115,22,0.12)',
              display: 'grid',
              placeItems: 'center',
              fontSize: '0.72rem',
              fontWeight: 900,
            }}
          >
            {paceProgress >= 1 ? 'GO' : `${Math.round(paceProgress * 100)}%`}
          </div>
          <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            {paceProgress >= 1 ? 'Ready to feed!' : 'Recharging food pellet...'}
          </span>
        </div>

        {feedback && <div className={`feedback-banner feedback-${feedback.kind}`}>{feedback.text}</div>}
      </div>
    </div>
  );
};
