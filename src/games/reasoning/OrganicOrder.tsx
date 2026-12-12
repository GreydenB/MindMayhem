import React, { useMemo, useState } from 'react';
import { Ban, CheckCircle2, Sprout } from 'lucide-react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { pickRandom, shuffle } from '../../utils/gameHelpers';

interface SeedType {
  id: string;
  label: string;
  emoji: string;
  color: string;
}

const SEEDS: SeedType[] = [
  { id: 'carrot', label: 'Carrot', emoji: '🥕', color: '#fb923c' },
  { id: 'tomato', label: 'Tomato', emoji: '🍅', color: '#ef4444' },
  { id: 'corn', label: 'Corn', emoji: '🌽', color: '#facc15' },
  { id: 'lettuce', label: 'Lettuce', emoji: '🥬', color: '#4ade80' },
  { id: 'eggplant', label: 'Eggplant', emoji: '🍆', color: '#a855f7' },
  { id: 'radish', label: 'Radish', emoji: '🌱', color: '#5eb1bf' },
];

interface Constraint {
  text: string;
  check: (order: string[]) => boolean;
}

interface OrderPuzzle {
  seeds: SeedType[];
  constraints: Constraint[];
  isImpossible: boolean;
}

function permutations<T>(arr: T[]): T[][] {
  if (arr.length <= 1) return [arr];
  const res: T[][] = [];
  for (let i = 0; i < arr.length; i++) {
    const rest = [...arr.slice(0, i), ...arr.slice(i + 1)];
    for (const p of permutations(rest)) {
      res.push([arr[i], ...p]);
    }
  }
  return res;
}

function generateOrderPuzzle(round: number, tier: number): OrderPuzzle {
  const effective = round + Math.floor((tier - 1) * 0.6);
  const count = effective <= 2 ? 3 : effective <= 4 ? 4 : effective <= 7 ? 5 : 6;
  const activeSeeds = shuffle(SEEDS).slice(0, count);
  const seedIds = activeSeeds.map((s) => s.id);
  const targetOrder = shuffle(seedIds);
  const pos = (id: string, order: string[]) => order.indexOf(id);
  const nameOf = (id: string) => activeSeeds.find((s) => s.id === id)!.label;

  // Build candidate true constraints from targetOrder
  const pool: Constraint[] = [];
  for (let i = 0; i < count; i++) {
    for (let j = i + 1; j < count; j++) {
      const a = targetOrder[i];
      const b = targetOrder[j];
      if (j - i === 1) {
        pool.push({
          text: `${nameOf(a)} is planted immediately before ${nameOf(b)}.`,
          check: (ord) => pos(a, ord) + 1 === pos(b, ord),
        });
      } else {
        pool.push({
          text: `${nameOf(a)} is planted somewhere before ${nameOf(b)}.`,
          check: (ord) => pos(a, ord) < pos(b, ord),
        });
      }
    }
  }

  for (let i = 0; i < count; i++) {
    const id = targetOrder[i];
    const notSlot = (i + 1) % count;
    pool.push({
      text: `${nameOf(id)} is NOT in Bed ${notSlot + 1}.`,
      check: (ord) => pos(id, ord) !== notSlot,
    });
    if (i === 0 || i === count - 1) {
      pool.push({
        text: `${nameOf(id)} is on an end bed (Bed 1 or Bed ${count}).`,
        check: (ord) => pos(id, ord) === 0 || pos(id, ord) === count - 1,
      });
    }
  }

  // Pick enough constraints to narrow down solutions cleanly
  const allPerms = permutations(seedIds);
  const chosen: Constraint[] = [];
  for (const c of shuffle(pool)) {
    const curValid = allPerms.filter((p) => chosen.every((rule) => rule.check(p)));
    if (curValid.length <= 1) break;
    const after = curValid.filter((p) => c.check(p));
    if (after.length < curValid.length && chosen.length < count + 1) {
      chosen.push(c);
    }
  }

  // On rounds 4 or 5, 45% chance to inject a genuine contradiction so "Impossible!" is actively tested
  const makeImpossible = round >= 4 && Math.random() < 0.45;
  if (makeImpossible && chosen.length >= 2) {
    const a = targetOrder[0];
    const b = targetOrder[count - 1];
    chosen.push({
      text: `${nameOf(b)} is planted somewhere before ${nameOf(a)}.`,
      check: (ord) => pos(b, ord) < pos(a, ord),
    });
  }

  const validSolutions = allPerms.filter((p) => chosen.every((c) => c.check(p)));

  return {
    seeds: activeSeeds,
    constraints: chosen,
    isImpossible: validSolutions.length === 0,
  };
}

export const OrganicOrder: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const TOTAL_ROUNDS = 5;
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const puzzle = useMemo(() => generateOrderPuzzle(round, initialTier), [round, initialTier]);
  const [slots, setSlots] = useState<(string | null)[]>(() =>
    Array(puzzle.seeds.length).fill(null)
  );
  const [selectedSeedId, setSelectedSeedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; kind: 'good' | 'bad' | 'info' } | null>(
    null
  );

  React.useEffect(() => {
    setSlots(Array(puzzle.seeds.length).fill(null));
  }, [puzzle.seeds.length, round]);

  const advanceRound = (pts: number, msg: string) => {
    sound.correct();
    const nextScore = score + pts;
    setScore(nextScore);
    if (round >= TOTAL_ROUNDS) {
      const acc = Math.max(0.25, 1 - mistakes / (TOTAL_ROUNDS * 2));
      onFinish({
        score: nextScore,
        accuracy: acc,
        levelReached: TOTAL_ROUNDS,
        mistakes,
        summary: `Completed all ${TOTAL_ROUNDS} garden constraint puzzles!`,
        metrics: [
          { label: 'Gardens Planted', value: `${TOTAL_ROUNDS}/${TOTAL_ROUNDS}` },
          { label: 'Mistakes', value: `${mistakes}` },
        ],
      });
    } else {
      setFeedback({ text: msg, kind: 'good' });
      window.setTimeout(() => {
        const nextRound = round + 1;
        setRound(nextRound);
        setSelectedSeedId(null);
        setFeedback(null);
      }, 750);
    }
  };

  const handleSeedClick = (id: string) => {
    sound.click();
    if (slots.includes(id)) {
      setSlots((prev) => prev.map((x) => (x === id ? null : x)));
      setSelectedSeedId(id);
      return;
    }
    const firstEmpty = slots.findIndex((x) => x === null);
    if (selectedSeedId === id) {
      setSelectedSeedId(null);
    } else if (firstEmpty !== -1 && selectedSeedId === null) {
      const copy = [...slots];
      copy[firstEmpty] = id;
      setSlots(copy);
    } else {
      setSelectedSeedId(id);
    }
  };

  const handleSlotClick = (idx: number) => {
    sound.click();
    if (selectedSeedId) {
      const copy = slots.map((x) => (x === selectedSeedId ? null : x));
      copy[idx] = selectedSeedId;
      setSlots(copy);
      setSelectedSeedId(null);
      return;
    }
    if (slots[idx]) {
      const copy = [...slots];
      copy[idx] = null;
      setSlots(copy);
    }
  };

  const handleSubmit = () => {
    if (puzzle.isImpossible) {
      sound.wrong();
      setMistakes((m) => m + 1);
      setFeedback({
        text: 'Watch closely! One of these clues contradicts the others — check Impossible!',
        kind: 'bad',
      });
      return;
    }

    if (slots.some((x) => x === null)) {
      setFeedback({ text: 'Plant a seed packet in every garden bed first.', kind: 'info' });
      return;
    }

    const order = slots as string[];
    const failedIdx = puzzle.constraints.findIndex((c) => !c.check(order));
    if (failedIdx === -1) {
      advanceRound(180 + round * 30, `Garden ${round} satisfies every rule!`);
    } else {
      sound.wrong();
      setMistakes((m) => m + 1);
      setFeedback({
        text: `Rule #${failedIdx + 1} violated: "${puzzle.constraints[failedIdx].text}"`,
        kind: 'bad',
      });
    }
  };

  const handleImpossible = () => {
    if (puzzle.isImpossible) {
      advanceRound(220 + round * 30, 'Sharp catch! Those constraints are impossible!');
    } else {
      sound.wrong();
      setMistakes((m) => m + 1);
      setFeedback({
        text: 'A valid garden order actually DOES exist for these clues!',
        kind: 'bad',
      });
    }
  };

  return (
    <div>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Garden</span>
          <span className="hud-val">
            {round} / {TOTAL_ROUNDS}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-val" style={{ color: '#a855f7' }}>
            {score}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Mistakes</span>
          <span className="hud-val">{mistakes}</span>
        </div>
      </div>

      <div className="game-stage" style={{ gap: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#4ade80' }}>
          <Sprout size={20} />
          <strong>Active Planting Rules</strong>
        </div>

        {/* Clues List */}
        <div
          style={{
            width: '100%',
            maxWidth: 560,
            background: '#0a1020',
            border: '1px solid var(--border)',
            borderRadius: 6,
            padding: '12px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          {puzzle.constraints.map((c, i) => (
            <div key={i} style={{ fontSize: '0.9rem', color: '#e2e8f0' }}>
              <strong style={{ color: '#a855f7' }}>{i + 1}.</strong> {c.text}
            </div>
          ))}
        </div>

        {/* Garden Beds */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
          {slots.map((seedId, idx) => {
            const seed = puzzle.seeds.find((s) => s.id === seedId);
            return (
              <button
                key={idx}
                onClick={() => handleSlotClick(idx)}
                style={{
                  width: 96,
                  height: 98,
                  borderRadius: 6,
                  background: seed ? 'rgba(16,185,129,0.14)' : 'rgba(255,255,255,0.04)',
                  border: seed ? `2px solid ${seed.color}` : '2px dashed rgba(148,163,184,0.3)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 4,
                }}
              >
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Bed {idx + 1}</span>
                {seed ? (
                  <>
                    <span style={{ fontSize: '1.75rem' }}>{seed.emoji}</span>
                    <span style={{ fontSize: '0.76rem', fontWeight: 700 }}>{seed.label}</span>
                  </>
                ) : (
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Empty</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Seed Shelf */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
          {puzzle.seeds.map((s) => {
            const placed = slots.includes(s.id);
            const selected = selectedSeedId === s.id;
            return (
              <button
                key={s.id}
                onClick={() => handleSeedClick(s.id)}
                style={{
                  padding: '8px 14px',
                  borderRadius: 4,
                  background: selected ? 'rgba(245,158,11,0.22)' : '#1e293b',
                  border: selected
                    ? '2px solid #f59e0b'
                    : placed
                    ? '1px solid rgba(16,185,129,0.4)'
                    : '1px solid var(--border-strong)',
                  opacity: placed ? 0.5 : 1,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontWeight: 700,
                }}
              >
                <span>{s.emoji}</span>
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>

        {feedback && <div className={`feedback-banner feedback-${feedback.kind}`}>{feedback.text}</div>}

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button className="btn btn-primary" onClick={handleSubmit}>
            <CheckCircle2 size={16} /> Plant Garden
          </button>
          {(round >= 3 || initialTier >= 3) && (
            <button className="btn btn-secondary" onClick={handleImpossible}>
              <Ban size={16} /> Impossible!
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
