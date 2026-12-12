import React, { useCallback, useEffect, useRef, useState } from 'react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { useGameTimer } from '../../utils/gameHelpers';

interface BeatNote {
  id: number;
  lane: 0 | 1 | 2 | 3; // D, F (blue left), J, K (pink right)
  hitTimeMs: number;
  resolved: boolean;
}

const LANES: Array<{
  key: string;
  label: string;
  color: string;
  drum: 'kick' | 'tom' | 'snare' | 'rim';
}> = [
  { key: 'd', label: 'D', color: '#38bdf8', drum: 'kick' },
  { key: 'f', label: 'F', color: '#3b82f6', drum: 'tom' },
  { key: 'j', label: 'J', color: '#ec4899', drum: 'snare' },
  { key: 'k', label: 'K', color: '#f472b6', drum: 'rim' },
];

export const FeelingTheBeat: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const DURATION = 45;
  const BPM = 104 + (initialTier - 1) * 6;
  const BEAT_MS = (60 / BPM) * 1000;
  const TRAVEL_MS = Math.max(1150, 1650 - (initialTier - 1) * 45);

  const [notes, setNotes] = useState<BeatNote[]>([]);
  const [nowMs, setNowMs] = useState(() => performance.now());
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [perfects, setPerfects] = useState(0);
  const [goods, setGoods] = useState(0);
  const [misses, setMisses] = useState(0);
  const [judgeText, setJudgeText] = useState<string>('Listen to the groove & hit D / F / J / K!');
  const [activeLane, setActiveLane] = useState<number | null>(null);

  const notesRef = useRef<BeatNote[]>([]);
  notesRef.current = notes;
  const finishedRef = useRef(false);
  const statsRef = useRef({ score, perfects, goods, misses, combo });
  statsRef.current = { score, perfects, goods, misses, combo };

  const handleExpire = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const s = statsRef.current;
    const hits = s.perfects + s.goods;
    const total = hits + s.misses;
    onFinish({
      score: s.score,
      accuracy: total > 0 ? hits / total : 1,
      levelReached: Math.max(1, Math.floor(hits / 8) + 1),
      mistakes: s.misses,
      summary: `Locked onto the rhythm: ${s.perfects} Perfect, ${s.goods} Good, ${s.misses} Missed!`,
      metrics: [
        { label: 'Perfect Hits', value: `${s.perfects}` },
        { label: 'Good Hits', value: `${s.goods}` },
        { label: 'Missed', value: `${s.misses}` },
      ],
    });
  }, [onFinish]);

  const timeLeft = useGameTimer(DURATION, handleExpire, true);

  // Schedule rhythmic notes + metronome audio pulse
  useEffect(() => {
    const start = performance.now();
    let beatIdx = 1;
    let nextId = 1;

    // Pre-schedule pattern beats
    const beatTimer = window.setInterval(() => {
      const t = performance.now();
      // Subtle hihat/kick pulse every beat
      sound.drum(beatIdx % 2 === 1 ? 'kick' : 'hihat');

      // Spawn a note 3 beats ahead so player sees it travel cleanly
      const lane = (beatIdx % 4 === 0
        ? 3
        : beatIdx % 4 === 1
        ? 0
        : Math.random() < 0.5
        ? 1
        : 2) as 0 | 1 | 2 | 3;

      const hitTime = t + TRAVEL_MS;
      setNotes((prev) => [
        ...prev.filter((n) => !n.resolved && t - n.hitTimeMs < 400),
        { id: nextId++, lane, hitTimeMs: hitTime, resolved: false },
      ]);
      beatIdx++;
      void start;
    }, BEAT_MS);

    let raf = 0;
    const tick = () => {
      const t = performance.now();
      setNowMs(t);

      // Check expired missed notes
      const expired = notesRef.current.filter((n) => !n.resolved && t - n.hitTimeMs > 220);
      if (expired.length > 0) {
        setNotes((prev) =>
          prev.map((n) => (t - n.hitTimeMs > 220 ? { ...n, resolved: true } : n))
        );
        setMisses((m) => m + expired.length);
        setCombo(0);
        setJudgeText('Missed beat!');
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      window.clearInterval(beatTimer);
      cancelAnimationFrame(raf);
    };
  }, [BEAT_MS]);

  const hitLane = useCallback((laneIdx: 0 | 1 | 2 | 3) => {
    const t = performance.now();
    setActiveLane(laneIdx);
    window.setTimeout(() => setActiveLane((cur) => (cur === laneIdx ? null : cur)), 110);

    sound.drum(LANES[laneIdx].drum);

    const candidates = notesRef.current
      .filter((n) => !n.resolved && n.lane === laneIdx)
      .sort((a, b) => Math.abs(a.hitTimeMs - t) - Math.abs(b.hitTimeMs - t));

    const target = candidates[0];
    if (!target) return;

    const delta = Math.abs(target.hitTimeMs - t);
    if (delta <= 105) {
      setNotes((prev) => prev.map((n) => (n.id === target.id ? { ...n, resolved: true } : n)));
      const nextCombo = statsRef.current.combo + 1;
      const pts = 90 + Math.min(60, nextCombo * 5);
      setCombo(nextCombo);
      setPerfects((p) => p + 1);
      setScore((s) => s + pts);
      setJudgeText(`PERFECT! (+${pts})`);
    } else if (delta <= 210) {
      setNotes((prev) => prev.map((n) => (n.id === target.id ? { ...n, resolved: true } : n)));
      const nextCombo = statsRef.current.combo + 1;
      setCombo(nextCombo);
      setGoods((g) => g + 1);
      setScore((s) => s + 55);
      setJudgeText('GOOD! (+55)');
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      const idx = LANES.findIndex((l) => l.key === k);
      if (idx !== -1) {
        e.preventDefault();
        hitLane(idx as 0 | 1 | 2 | 3);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hitLane]);

  return (
    <div>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Time</span>
          <span className="hud-val">{timeLeft.toFixed(1)}s</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Combo</span>
          <span className="hud-val" style={{ color: '#f59e0b' }}>
            {combo}x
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
        <div style={{ fontWeight: 700, color: '#fde047', fontSize: '0.95rem' }}>{judgeText}</div>

        {/* 4-Lane Rhythm Track */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 72px)',
            gap: 10,
            padding: '12px 14px',
            background: '#091124',
            borderRadius: 6,
            border: '2px solid rgba(245,158,11,0.28)',
          }}
        >
          {LANES.map((lane, lIdx) => {
            const laneNotes = notes.filter((n) => !n.resolved && n.lane === lIdx);
            return (
              <div
                key={lane.key}
                style={{
                  position: 'relative',
                  height: 250,
                  borderRadius: 4,
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(148,163,184,0.14)',
                  overflow: 'hidden',
                }}
              >
                {/* Strike Line at bottom 22% */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: 36,
                    left: 4,
                    right: 4,
                    height: 10,
                    borderRadius: 999,
                    border: `2px solid ${lane.color}`,
                    opacity: 0.55,
                  }}
                />

                {laneNotes.map((n) => {
                  const progress = 1 - (n.hitTimeMs - nowMs) / TRAVEL_MS; // 0 top -> 1 strike
                  const yPct = progress * 82;
                  if (yPct < -10 || yPct > 105) return null;
                  return (
                    <div
                      key={n.id}
                      style={{
                        position: 'absolute',
                        top: `${yPct}%`,
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: 40,
                        height: 20,
                        borderRadius: 999,
                        background: lane.color,
                        boxShadow: `0 0 14px ${lane.color}`,
                      }}
                    />
                  );
                })}

                <button
                  onClick={() => hitLane(lIdx as 0 | 1 | 2 | 3)}
                  style={{
                    position: 'absolute',
                    bottom: 6,
                    left: 6,
                    right: 6,
                    height: 36,
                    borderRadius: 8,
                    background: activeLane === lIdx ? lane.color : '#17233d',
                    color: activeLane === lIdx ? '#0f172a' : '#f8fafc',
                    fontWeight: 900,
                    border: `1px solid ${lane.color}`,
                  }}
                >
                  {lane.label}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
