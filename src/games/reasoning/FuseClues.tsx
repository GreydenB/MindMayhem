import React, { useMemo, useState } from 'react';
import { Lightbulb, RotateCcw, Zap } from 'lucide-react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { randInt, shuffle } from '../../utils/gameHelpers';

interface FusePuzzle {
  sequence: number[];
  blankIndices: number[];
  tray: number[];
  ruleHint: string;
}

function generateFusePuzzle(round: number, tier: number): FusePuzzle {
  const effective = round + Math.floor((tier - 1) * 0.75);
  const len = effective <= 2 ? 6 : effective <= 5 ? 7 : 8;
  let seq: number[] = [];
  let ruleHint = '';

  if (effective === 1) {
    const start = randInt(2, 12);
    const step = randInt(3, 7);
    seq = Array.from({ length: len }, (_, i) => start + i * step);
    ruleHint = 'Constant difference between adjacent fuses';
  } else if (effective === 2) {
    const start = randInt(30, 55);
    const step = randInt(3, 7);
    seq = Array.from({ length: len }, (_, i) => start - i * step);
    ruleHint = 'Constant subtraction across the panel';
  } else if (effective === 3) {
    const start = randInt(2, 10);
    const a = randInt(2, 5);
    const b = randInt(6, 10);
    seq = [start];
    for (let i = 1; i < len; i++) {
      seq.push(seq[i - 1] + (i % 2 === 1 ? a : b));
    }
    ruleHint = 'Alternating step increments';
  } else if (effective === 4) {
    const start = randInt(1, 8);
    const base = randInt(2, 4);
    seq = [start];
    for (let i = 1; i < len; i++) {
      seq.push(seq[i - 1] + i * base);
    }
    ruleHint = 'Step size increases uniformly each socket';
  } else if (effective === 5) {
    const a0 = randInt(1, 4);
    const a1 = randInt(3, 7);
    seq = [a0, a1];
    for (let i = 2; i < len; i++) {
      seq.push(seq[i - 1] + seq[i - 2]);
    }
    ruleHint = 'Each fuse sums the previous two';
  } else {
    const evenStart = randInt(4, 14);
    const evenStep = randInt(3, 7);
    const oddStart = randInt(24, 42);
    const oddStep = randInt(2, 6);
    seq = Array.from({ length: len }, (_, i) =>
      i % 2 === 0 ? evenStart + (i / 2) * evenStep : oddStart - Math.floor(i / 2) * oddStep
    );
    ruleHint = 'Two interleaved sequences (odd vs even slots)';
  }

  const numBlanks = effective <= 2 ? 2 : effective <= 5 ? 3 : 4;
  const candidateIdx = Array.from({ length: len - 1 }, (_, i) => i + 1);
  const blankIndices = shuffle(candidateIdx)
    .slice(0, numBlanks)
    .sort((a, b) => a - b);

  const answers = blankIndices.map((idx) => seq[idx]);
  const distractors = new Set<number>();
  while (distractors.size < Math.min(5, effective + 1)) {
    const base = answers[randInt(0, answers.length - 1)];
    const candidate = base + randInt(-6, 6);
    if (candidate >= 0 && !answers.includes(candidate)) {
      distractors.add(candidate);
    }
  }

  return {
    sequence: seq,
    blankIndices,
    tray: shuffle([...answers, ...Array.from(distractors)]),
    ruleHint,
  };
}

export const FuseClues: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const TOTAL_ROUNDS = 5;
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [placed, setPlaced] = useState<Record<number, number | null>>({});
  const [selectedSocket, setSelectedSocket] = useState<number | null>(null);
  const [selectedTrayIdx, setSelectedTrayIdx] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; kind: 'good' | 'bad' | 'info' } | null>(
    null
  );
  const [wrongSockets, setWrongSockets] = useState<number[]>([]);
  const [startTs] = useState(() => performance.now());

  const puzzle = useMemo(() => generateFusePuzzle(round, initialTier), [round, initialTier]);

  // Map tray indices currently used in sockets
  const usedTrayIndices = useMemo(() => {
    const map = new Map<number, number>(); // socketIdx -> trayIdx
    const used = new Set<number>();
    for (const bIdx of puzzle.blankIndices) {
      const val = placed[bIdx];
      if (val !== null && val !== undefined) {
        const tIdx = puzzle.tray.findIndex((v, idx) => v === val && !used.has(idx));
        if (tIdx !== -1) {
          used.add(tIdx);
          map.set(bIdx, tIdx);
        }
      }
    }
    return used;
  }, [placed, puzzle]);

  const placeValueInSocket = (socketIdx: number, val: number) => {
    sound.click();
    setWrongSockets((prev) => prev.filter((x) => x !== socketIdx));
    setPlaced((prev) => ({ ...prev, [socketIdx]: val }));
    setSelectedSocket(null);
    setSelectedTrayIdx(null);
  };

  const handleSocketClick = (idx: number) => {
    if (!puzzle.blankIndices.includes(idx)) return;
    if (selectedTrayIdx !== null) {
      placeValueInSocket(idx, puzzle.tray[selectedTrayIdx]);
      return;
    }
    if (placed[idx] !== null && placed[idx] !== undefined) {
      sound.click();
      setPlaced((prev) => ({ ...prev, [idx]: null }));
      setWrongSockets((prev) => prev.filter((x) => x !== idx));
      setSelectedSocket(idx);
    } else {
      sound.click();
      setSelectedSocket(selectedSocket === idx ? null : idx);
    }
  };

  const handleTrayClick = (tIdx: number) => {
    if (usedTrayIndices.has(tIdx)) return;
    if (selectedSocket !== null) {
      placeValueInSocket(selectedSocket, puzzle.tray[tIdx]);
      return;
    }
    const nextEmpty = puzzle.blankIndices.find(
      (b) => placed[b] === null || placed[b] === undefined
    );
    if (nextEmpty !== undefined && selectedTrayIdx === null) {
      // Quick-click fills next open socket or selects fuse
      placeValueInSocket(nextEmpty, puzzle.tray[tIdx]);
      return;
    }
    sound.click();
    setSelectedTrayIdx(selectedTrayIdx === tIdx ? null : tIdx);
  };

  const handleHint = () => {
    const target = puzzle.blankIndices.find((b) => placed[b] !== puzzle.sequence[b]);
    if (target === undefined) return;
    sound.click();
    setHintsUsed((h) => h + 1);
    setPlaced((prev) => ({ ...prev, [target]: puzzle.sequence[target] }));
    setWrongSockets((prev) => prev.filter((x) => x !== target));
    setFeedback({ text: `Hint: ${puzzle.ruleHint}`, kind: 'info' });
  };

  const handleSubmit = () => {
    const allFilled = puzzle.blankIndices.every(
      (b) => placed[b] !== null && placed[b] !== undefined
    );
    if (!allFilled) {
      setFeedback({ text: 'Fill all empty fuse sockets first.', kind: 'info' });
      return;
    }

    const wrong = puzzle.blankIndices.filter((b) => placed[b] !== puzzle.sequence[b]);
    if (wrong.length === 0) {
      sound.correct();
      const roundPoints = Math.max(80, 180 + round * 25 - wrongSockets.length * 20);
      const nextScore = score + roundPoints;
      setScore(nextScore);

      if (round >= TOTAL_ROUNDS) {
        const totalDecisions = TOTAL_ROUNDS * 3;
        const acc = Math.max(0.25, 1 - (mistakes + hintsUsed * 0.5) / totalDecisions);
        const avgMs = (performance.now() - startTs) / TOTAL_ROUNDS;
        onFinish({
          score: nextScore,
          accuracy: acc,
          levelReached: TOTAL_ROUNDS,
          mistakes,
          summary: `Restored power to all ${TOTAL_ROUNDS} apartment floors!`,
          metrics: [
            { label: 'Floors Restored', value: `${TOTAL_ROUNDS}/${TOTAL_ROUNDS}` },
            { label: 'Mistakes', value: `${mistakes}` },
            { label: 'Hints Used', value: `${hintsUsed}` },
            { label: 'Avg Floor Time', value: `${(avgMs / 1000).toFixed(1)}s` },
          ],
        });
      } else {
        setFeedback({ text: `Floor ${round} powered! (+${roundPoints} pts)`, kind: 'good' });
        window.setTimeout(() => {
          setRound((r) => r + 1);
          setPlaced({});
          setWrongSockets([]);
          setSelectedSocket(null);
          setSelectedTrayIdx(null);
          setFeedback(null);
        }, 650);
      }
    } else {
      sound.wrong();
      setMistakes((m) => m + 1);
      setWrongSockets(wrong);
      setFeedback({
        text: `${wrong.length} fuse${wrong.length > 1 ? 's' : ''} sparked! Adjust the red sockets.`,
        kind: 'bad',
      });
    }
  };

  return (
    <div>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Floor</span>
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

      <div className="game-stage" style={{ gap: 22 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#d4a359' }}>
          <Zap size={20} />
          <strong>Breaker Panel — Floor {round} (Tier {initialTier})</strong>
        </div>

        {/* Fuse Box Panel */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 12,
            justifyContent: 'center',
            padding: '20px 18px',
            background: '#0b1224',
            border: '2px solid rgba(148,163,184,0.22)',
            borderRadius: 6,
            maxWidth: '100%',
          }}
        >
          {puzzle.sequence.map((val, idx) => {
            const isBlank = puzzle.blankIndices.includes(idx);
            const userVal = placed[idx];
            const isWrong = wrongSockets.includes(idx);
            const isSelected = selectedSocket === idx;

            return (
              <button
                key={idx}
                onClick={() => handleSocketClick(idx)}
                disabled={!isBlank}
                style={{
                  width: 68,
                  height: 82,
                  borderRadius: 4,
                  border: isWrong
                    ? '2px solid #ef4444'
                    : isSelected
                    ? '2px solid #f59e0b'
                    : isBlank
                    ? '2px dashed #6366f1'
                    : '2px solid rgba(16,185,129,0.45)',
                  background: isBlank
                    ? userVal !== null && userVal !== undefined
                      ? '#1e293b'
                      : 'rgba(99,102,241,0.1)'
                    : 'rgba(16,185,129,0.12)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 4,
                  fontFamily: 'var(--font-mono)',
                }}
              >
                <span style={{ fontSize: '0.65rem', color: 'var(--text-dim)' }}>#{idx + 1}</span>
                <span
                  style={{
                    fontSize: '1.35rem',
                    fontWeight: 800,
                    color: isBlank
                      ? userVal !== null && userVal !== undefined
                        ? '#f8fafc'
                        : '#818cf8'
                      : '#6ee7b7',
                  }}
                >
                  {isBlank ? (userVal !== null && userVal !== undefined ? userVal : '?') : val}
                </span>
              </button>
            );
          })}
        </div>

        {/* Fuse Tray */}
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 8 }}>
            Available Fuses (click a fuse to place it, or click a placed fuse to remove)
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
            {puzzle.tray.map((val, tIdx) => {
              const used = usedTrayIndices.has(tIdx);
              const selected = selectedTrayIdx === tIdx;
              return (
                <button
                  key={tIdx}
                  onClick={() => handleTrayClick(tIdx)}
                  disabled={used}
                  style={{
                    minWidth: 56,
                    height: 50,
                    padding: '0 14px',
                    borderRadius: 4,
                    fontFamily: 'var(--font-mono)',
                    fontSize: '1.15rem',
                    fontWeight: 800,
                    background: selected ? '#f59e0b' : used ? 'rgba(255,255,255,0.04)' : '#1e293b',
                    color: selected ? '#0f172a' : used ? '#475569' : '#f8fafc',
                    border: selected
                      ? '2px solid #fde047'
                      : '1px solid rgba(148,163,184,0.28)',
                  }}
                >
                  {val}
                </button>
              );
            })}
          </div>
        </div>

        {feedback && <div className={`feedback-banner feedback-${feedback.kind}`}>{feedback.text}</div>}

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button className="btn btn-secondary btn-sm" onClick={handleHint}>
            <Lightbulb size={15} /> Hint
          </button>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => {
              sound.click();
              setPlaced({});
              setWrongSockets([]);
            }}
          >
            <RotateCcw size={15} /> Clear
          </button>
          <button className="btn btn-primary" onClick={handleSubmit}>
            <Zap size={16} /> Power Floor
          </button>
        </div>
      </div>
    </div>
  );
};
