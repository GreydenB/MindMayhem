import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Briefcase } from 'lucide-react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { pickRandom, randInt } from '../../utils/gameHelpers';

interface BagColor {
  id: 'red' | 'blue' | 'yellow' | 'green';
  label: string;
  hex: string;
}

const BAG_COLORS: BagColor[] = [
  { id: 'red', label: 'Red', hex: '#ef4444' },
  { id: 'blue', label: 'Blue', hex: '#3b82f6' },
  { id: 'yellow', label: 'Yellow', hex: '#eab308' },
  { id: 'green', label: 'Green', hex: '#10b981' },
];

interface FloorEvent {
  floor: number;
  changes: Array<{ color: BagColor; delta: number }>;
}

interface ShiftData {
  activeColors: BagColor[];
  events: FloorEvent[];
  finalCounts: Record<string, number>;
}

function generateShift(shiftNum: number, tier: number): ShiftData {
  const effective = shiftNum + Math.floor((tier - 1) / 2);
  const numColors = effective === 1 ? 2 : effective === 2 ? 3 : 4;
  const activeColors = BAG_COLORS.slice(0, numColors);
  const numStops = Math.min(8, 2 + shiftNum + Math.floor((tier - 1) / 3));

  const counts: Record<string, number> = {};
  activeColors.forEach((c) => (counts[c.id] = 0));

  const events: FloorEvent[] = [];
  for (let i = 0; i < numStops; i++) {
    const floor = randInt(2, 12);
    const changes: Array<{ color: BagColor; delta: number }> = [];
    const numChanges = i === 0 ? 1 : randInt(1, 2);

    for (let k = 0; k < numChanges; k++) {
      const col = pickRandom(activeColors);
      const canUnload = counts[col.id] > 0;
      const delta = canUnload && Math.random() < 0.45 ? -1 : randInt(1, 2);
      // Avoid duplicate color in same floor event
      if (changes.some((ch) => ch.color.id === col.id)) continue;
      counts[col.id] = Math.max(0, counts[col.id] + delta);
      changes.push({ color: col, delta });
    }
    if (changes.length === 0) {
      const col = activeColors[0];
      counts[col.id] += 1;
      changes.push({ color: col, delta: 1 });
    }
    events.push({ floor, changes });
  }

  return { activeColors, events, finalCounts: counts };
}

export const MemoryServes: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const TOTAL_SHIFTS = 4;
  const [shiftNum, setShiftNum] = useState(1);
  const shift = useMemo(() => generateShift(shiftNum, initialTier), [shiftNum, initialTier]);
  const [eventIdx, setEventIdx] = useState(0);
  const [phase, setPhase] = useState<'floors' | 'quiz'>('floors');
  const [guesses, setGuesses] = useState<Record<string, number>>({});
  const [score, setScore] = useState(0);
  const [correctColors, setCorrectColors] = useState(0);
  const [totalColors, setTotalColors] = useState(0);
  const [feedback, setFeedback] = useState<{ text: string; kind: 'good' | 'bad' } | null>(null);

  const handleNextFloor = () => {
    sound.click();
    if (eventIdx + 1 >= shift.events.length) {
      const initGuess: Record<string, number> = {};
      shift.activeColors.forEach((c) => (initGuess[c.id] = 0));
      setGuesses(initGuess);
      setPhase('quiz');
    } else {
      setEventIdx((i) => i + 1);
    }
  };

  const handleSubmitCheckin = () => {
    let matches = 0;
    for (const c of shift.activeColors) {
      if ((guesses[c.id] ?? 0) === shift.finalCounts[c.id]) matches++;
    }
    const allRight = matches === shift.activeColors.length;
    if (allRight) sound.correct();
    else sound.wrong();

    const pts = matches * 75 + (allRight ? 80 : 0);
    const nextScore = score + pts;
    const nextCorrect = correctColors + matches;
    const nextTotal = totalColors + shift.activeColors.length;

    setScore(nextScore);
    setCorrectColors(nextCorrect);
    setTotalColors(nextTotal);

    if (shiftNum >= TOTAL_SHIFTS) {
      onFinish({
        score: nextScore,
        accuracy: nextTotal > 0 ? nextCorrect / nextTotal : 1,
        levelReached: TOTAL_SHIFTS,
        mistakes: nextTotal - nextCorrect,
        summary: `Completed ${TOTAL_SHIFTS} elevator shifts (${nextCorrect}/${nextTotal} exact color counts)!`,
        metrics: [
          { label: 'Exact Color Tallies', value: `${nextCorrect}/${nextTotal}` },
          { label: 'Shifts Worked', value: `${TOTAL_SHIFTS}` },
        ],
      });
    } else {
      const answerStr = shift.activeColors
        .map((c) => `${c.label}: ${shift.finalCounts[c.id]}`)
        .join(' • ');
      setFeedback({
        text: allRight
          ? `Exact inventory! (+${pts} pts)`
          : `Actual inventory was ${answerStr}. (+${pts} pts)`,
        kind: allRight ? 'good' : 'bad',
      });
      window.setTimeout(() => {
        setShiftNum((s) => s + 1);
        setEventIdx(0);
        setPhase('floors');
        setFeedback(null);
      }, 1150);
    }
  };

  const curEvent = shift.events[eventIdx];

  return (
    <div>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Shift</span>
          <span className="hud-val">
            {shiftNum} / {TOTAL_SHIFTS}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Stop</span>
          <span className="hud-val">
            {phase === 'floors' ? `${eventIdx + 1} / ${shift.events.length}` : 'Check-In'}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-val" style={{ color: '#3b82f6' }}>
            {score}
          </span>
        </div>
      </div>

      <div className="game-stage" style={{ gap: 20 }}>
        {phase === 'floors' ? (
          <>
            <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#93c5fd' }}>
              Floor {curEvent.floor} — Elevator Doors Open
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%', maxWidth: 420 }}>
              {curEvent.changes.map((ch, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '14px 18px',
                    borderRadius: 6,
                    background: '#0d1930',
                    border: `2px solid ${ch.color.hex}`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {ch.delta > 0 ? (
                      <ArrowUp size={20} color="#4ade80" />
                    ) : (
                      <ArrowDown size={20} color="#fb7185" />
                    )}
                    <span style={{ fontWeight: 800, fontSize: '1.05rem' }}>
                      {ch.delta > 0 ? `Load +${ch.delta}` : `Unload ${ch.delta}`} {ch.color.label}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {Array.from({ length: Math.abs(ch.delta) }).map((_, k) => (
                      <Briefcase key={k} size={24} color={ch.color.hex} />
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <button className="btn btn-primary" onClick={handleNextFloor}>
              {eventIdx + 1 >= shift.events.length ? 'Go to Lobby Check-In' : 'Close Doors → Next Floor'}
            </button>
          </>
        ) : (
          <>
            <div style={{ textAlign: 'center' }}>
              <h3 style={{ margin: '0 0 4px' }}>Lobby Check-In</h3>
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                How many suitcases of each color are currently inside your elevator?
              </p>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, justifyContent: 'center' }}>
              {shift.activeColors.map((c) => (
                <div
                  key={c.id}
                  style={{
                    width: 140,
                    padding: 14,
                    borderRadius: 6,
                    background: '#0d1930',
                    border: `2px solid ${c.hex}`,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800 }}>
                    <Briefcase size={18} color={c.hex} /> {c.label}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        sound.click();
                        setGuesses((g) => ({ ...g, [c.id]: Math.max(0, (g[c.id] ?? 0) - 1) }));
                      }}
                    >
                      −
                    </button>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '1.35rem', fontWeight: 800 }}>
                      {guesses[c.id] ?? 0}
                    </span>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        sound.click();
                        setGuesses((g) => ({ ...g, [c.id]: (g[c.id] ?? 0) + 1 }));
                      }}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {feedback && <div className={`feedback-banner feedback-${feedback.kind}`}>{feedback.text}</div>}

            <button className="btn btn-primary" onClick={handleSubmitCheckin} disabled={!!feedback}>
              Confirm Inventory
            </button>
          </>
        )}
      </div>
    </div>
  );
};
