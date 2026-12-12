import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Coffee } from 'lucide-react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { pickRandom, useGameTimer } from '../../utils/gameHelpers';

interface DrinkStation {
  id: number;
  drinkName: string;
  color: string;
  brewing: boolean;
  fill: number; // 0..105
  speed: number; // fill per frame
}

const DRINKS = [
  { name: 'Espresso', color: '#d97706', speed: 0.48 },
  { name: 'Latte', color: '#fbbf24', speed: 0.36 },
  { name: 'Mocha', color: '#ec4899', speed: 0.42 },
  { name: 'Matcha', color: '#10b981', speed: 0.34 },
];

function createStation(id: number, tier: number): DrinkStation {
  const d = pickRandom(DRINKS);
  const mult = 1 + (tier - 1) * 0.09;
  return {
    id,
    drinkName: d.name,
    color: d.color,
    brewing: false,
    fill: 0,
    speed: d.speed * mult,
  };
}

export const TroubleBrewing: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const DURATION = 45;
  const TARGET_MIN = 72;
  const TARGET_MAX = 92;

  const [stations, setStations] = useState<DrinkStation[]>(() => [
    createStation(0, initialTier),
    createStation(1, initialTier),
    createStation(2, initialTier),
    createStation(3, initialTier),
  ]);
  const [score, setScore] = useState(0);
  const [served, setServed] = useState(0);
  const [spills, setSpills] = useState(0);
  const [feedback, setFeedback] = useState<{ text: string; kind: 'good' | 'bad' } | null>(null);

  const finishedRef = useRef(false);
  const statsRef = useRef({ score, served, spills });
  statsRef.current = { score, served, spills };

  const handleExpire = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const s = statsRef.current;
    const total = s.served + s.spills;
    onFinish({
      score: s.score,
      accuracy: total > 0 ? s.served / total : 1,
      levelReached: Math.max(1, Math.floor(s.served / 4) + 1),
      mistakes: s.spills,
      summary: `Served ${s.served} perfect coffees across 4 espresso stations!`,
      metrics: [
        { label: 'Served in Zone', value: `${s.served}` },
        { label: 'Spills / Bad Pours', value: `${s.spills}` },
      ],
    });
  }, [onFinish]);

  const timeLeft = useGameTimer(DURATION, handleExpire, true);

  // Continuous fill loop
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      setStations((prev) =>
        prev.map((st) => {
          if (!st.brewing) return st;
          const nf = st.fill + st.speed;
          if (nf >= 100) {
            sound.wrong();
            setSpills((sp) => sp + 1);
            setScore((sc) => Math.max(0, sc - 30));
            setFeedback({ text: `Station ${st.id + 1} overflowed! (-30)`, kind: 'bad' });
            return createStation(st.id, initialTier);
          }
          return { ...st, fill: nf };
        })
      );
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [initialTier]);

  const handleStationClick = useCallback((idx: number) => {
    setStations((prev) =>
      prev.map((st, i) => {
        if (i !== idx) return st;
        if (!st.brewing) {
          sound.click();
          return { ...st, brewing: true };
        }
        if (st.fill >= TARGET_MIN && st.fill <= TARGET_MAX) {
          sound.correct();
          setServed((sv) => sv + 1);
          setScore((sc) => sc + 110);
          setFeedback({ text: `Perfect ${st.drinkName}! +110`, kind: 'good' });
        } else {
          sound.wrong();
          setSpills((sp) => sp + 1);
          setFeedback({
            text:
              st.fill < TARGET_MIN
                ? `${st.drinkName} underfilled!`
                : `${st.drinkName} overfilled!`,
            kind: 'bad',
          });
        }
        return createStation(st.id, initialTier);
      })
    );
  }, [initialTier]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key >= '1' && e.key <= '4') {
        handleStationClick(Number(e.key) - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleStationClick]);

  return (
    <div>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Time</span>
          <span className="hud-val">{timeLeft.toFixed(1)}s</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Served</span>
          <span className="hud-val">{served}</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-val" style={{ color: '#f59e0b' }}>
            {score}
          </span>
        </div>
      </div>

      <div className="game-stage" style={{ gap: 18 }}>
        <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)', textAlign: 'center' }}>
          Start brewing cups and click <strong>Serve</strong> when the liquid enters the{' '}
          <strong style={{ color: '#10b981' }}>green target zone</strong> (keys 1–4)!
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(132px, 1fr))', gap: 14, width: '100%', maxWidth: 600 }}>
          {stations.map((st, idx) => {
            const inZone = st.brewing && st.fill >= TARGET_MIN && st.fill <= TARGET_MAX;
            return (
              <button
                key={st.id}
                onClick={() => handleStationClick(idx)}
                style={{
                  padding: 14,
                  borderRadius: 6,
                  background: '#0c152a',
                  border: inZone
                    ? '2px solid #10b981'
                    : st.brewing
                    ? '2px solid #f59e0b'
                    : '1px solid var(--border-strong)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--text-muted)' }}>
                  [{idx + 1}] {st.drinkName}
                </div>

                {/* Vertical Cup Gauge */}
                <div
                  style={{
                    width: 66,
                    height: 120,
                    borderRadius: 4,
                    background: '#16223d',
                    border: '2px solid rgba(148,163,184,0.3)',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  {/* Green Target Zone Band */}
                  <div
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      bottom: `${TARGET_MIN}%`,
                      height: `${TARGET_MAX - TARGET_MIN}%`,
                      background: 'rgba(16,185,129,0.28)',
                      borderTop: '2px dashed #10b981',
                      borderBottom: '2px dashed #10b981',
                      zIndex: 2,
                    }}
                  />
                  {/* Liquid */}
                  <div
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      bottom: 0,
                      height: `${Math.min(100, st.fill)}%`,
                      background: st.color,
                      opacity: 0.85,
                    }}
                  />
                </div>

                <div
                  style={{
                    fontSize: '0.84rem',
                    fontWeight: 800,
                    color: !st.brewing ? '#38bdf8' : inZone ? '#4ade80' : '#fbbf24',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  <Coffee size={15} />
                  {!st.brewing ? 'Start Brew' : inZone ? 'SERVE NOW!' : 'Brewing...'}
                </div>
              </button>
            );
          })}
        </div>

        {feedback && <div className={`feedback-banner feedback-${feedback.kind}`}>{feedback.text}</div>}
      </div>
    </div>
  );
};
