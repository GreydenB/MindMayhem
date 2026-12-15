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
  const [judgeText, setJudgeText] = useState<string>('Tap D, F, J or K as each note meets its ring.');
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
        <div className="cue">{judgeText}</div>

        {/* 4-Lane Rhythm Track */}
        <div className="rhythm">
          {LANES.map((lane, lIdx) => {
            const laneNotes = notes.filter((n) => !n.resolved && n.lane === lIdx);
            return (
              <div key={lane.key} className="lane" style={{color:lane.color}}>
                  <div className="strike" />
                  {laneNotes.map((n) => {
                  const progress = 1 - (n.hitTimeMs - nowMs) / TRAVEL_MS; // 0 top -> 1 strike
                  const yPct = progress * 82;
                  if (yPct < -10 || yPct > 105) return null;
                  return (
                    <div
                      key={n.id} className="note" style={{top:`${yPct}%`}} />
                  );
                })}

                <button
                  onClick={() => hitLane(lIdx as 0 | 1 | 2 | 3)}
                  data-active={activeLane===lIdx}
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
