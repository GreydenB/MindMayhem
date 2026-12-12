import React, { useMemo, useState } from 'react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { pickRandom, shuffle } from '../../utils/gameHelpers';

type ShapeType = 'circle' | 'triangle' | 'square' | 'diamond';
type FillType = 'solid' | 'hollow' | 'striped';
type ColorKey = 'cyan' | 'amber' | 'rose' | 'emerald';

interface CardSpec {
  shape: ShapeType;
  fill: FillType;
  color: ColorKey;
  count: 1 | 2 | 3;
}

interface SecretRule {
  label: string;
  test: (c: CardSpec) => boolean;
}

const COLORS: Record<ColorKey, string> = {
  cyan: '#38bdf8',
  amber: '#fbbf24',
  rose: '#fb7185',
  emerald: '#34d399',
};

const SHAPES: ShapeType[] = ['circle', 'triangle', 'square', 'diamond'];
const FILLS: FillType[] = ['solid', 'hollow', 'striped'];
const COLOR_KEYS: ColorKey[] = ['cyan', 'amber', 'rose', 'emerald'];
const COUNTS: Array<1 | 2 | 3> = [1, 2, 3];

const RULE_POOL: SecretRule[] = [
  { label: 'Hollow outline shapes', test: (c) => c.fill === 'hollow' },
  { label: 'Striped fill', test: (c) => c.fill === 'striped' },
  { label: 'Exactly 3 symbols', test: (c) => c.count === 3 },
  { label: 'Exactly 1 symbol', test: (c) => c.count === 1 },
  { label: 'Diamond shape', test: (c) => c.shape === 'diamond' },
  { label: 'Triangle shape', test: (c) => c.shape === 'triangle' },
  { label: 'Cyan color', test: (c) => c.color === 'cyan' },
  { label: 'Rose color', test: (c) => c.color === 'rose' },
];

const HARD_RULES: SecretRule[] = [
  { label: 'Solid Circle', test: (c) => c.fill === 'solid' && c.shape === 'circle' },
  { label: 'Hollow Triangle', test: (c) => c.fill === 'hollow' && c.shape === 'triangle' },
  { label: '2 Emerald shapes', test: (c) => c.count === 2 && c.color === 'emerald' },
  { label: 'Amber Square', test: (c) => c.color === 'amber' && c.shape === 'square' },
  { label: 'Striped Diamond (Count 1 or 2)', test: (c) => c.fill === 'striped' && c.shape === 'diamond' },
  { label: '3 Cyan Shapes (Non-Solid)', test: (c) => c.count === 3 && c.color === 'cyan' && c.fill !== 'solid' },
];

function randomCard(): CardSpec {
  return {
    shape: pickRandom(SHAPES),
    fill: pickRandom(FILLS),
    color: pickRandom(COLOR_KEYS),
    count: pickRandom(COUNTS),
  };
}

function makeCardMatching(rule: SecretRule, shouldMatch: boolean): CardSpec {
  for (let i = 0; i < 300; i++) {
    const c = randomCard();
    if (rule.test(c) === shouldMatch) return c;
  }
  return randomCard();
}

interface RowData {
  cards: CardSpec[];
  correctIdx: number;
  wrongPicked: number[];
  solved: boolean;
}

function generateRoundRows(rule: SecretRule, numRows = 6): RowData[] {
  const rows: RowData[] = [];
  for (let i = 0; i < numRows; i++) {
    const good = makeCardMatching(rule, true);
    const bad1 = makeCardMatching(rule, false);
    const bad2 = makeCardMatching(rule, false);
    const ordered = shuffle([
      { card: good, isGood: true },
      { card: bad1, isGood: false },
      { card: bad2, isGood: false },
    ]);
    rows.push({
      cards: ordered.map((x) => x.card),
      correctIdx: ordered.findIndex((x) => x.isGood),
      wrongPicked: [],
      solved: i === 0, // Row 1 starts solved in green as first observation
    });
  }
  return rows;
}

const CardVisual: React.FC<{ card: CardSpec; compact?: boolean }> = ({ card, compact }) => {
  const hex = COLORS[card.color];
  const sz = compact ? 18 : 26;
  const patternId = `stripe-${card.color}-${card.shape}-${compact ? 's' : 'l'}`;

  const renderShape = (idx: number) => {
    const fillAttr =
      card.fill === 'solid' ? hex : card.fill === 'hollow' ? 'transparent' : `url(#${patternId})`;

    return (
      <svg key={idx} width={sz} height={sz} viewBox="0 0 32 32">
        <defs>
          <pattern id={patternId} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" stroke={hex} strokeWidth="3" />
          </pattern>
        </defs>
        {card.shape === 'circle' && (
          <circle cx="16" cy="16" r="11" fill={fillAttr} stroke={hex} strokeWidth="3" />
        )}
        {card.shape === 'square' && (
          <rect x="5" y="5" width="22" height="22" rx="3" fill={fillAttr} stroke={hex} strokeWidth="3" />
        )}
        {card.shape === 'triangle' && (
          <polygon points="16,4 28,27 4,27" fill={fillAttr} stroke={hex} strokeWidth="3" strokeLinejoin="round" />
        )}
        {card.shape === 'diamond' && (
          <polygon points="16,3 29,16 16,29 3,16" fill={fillAttr} stroke={hex} strokeWidth="3" strokeLinejoin="round" />
        )}
      </svg>
    );
  };

  return (
    <div style={{ display: 'flex', gap: compact ? 3 : 6, alignItems: 'center', justifyContent: 'center' }}>
      {Array.from({ length: card.count }).map((_, i) => renderShape(i))}
    </div>
  );
};

export const RuledOut: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const TOTAL_ROUNDS = 4;
  const rowsPerRound = initialTier >= 4 ? 7 : 6;
  const selectedRules = useMemo(() => {
    const pool = initialTier >= 4 ? [...HARD_RULES, ...RULE_POOL.slice(4)] : RULE_POOL;
    return shuffle(pool).slice(0, TOTAL_ROUNDS);
  }, [initialTier]);

  const [roundIdx, setRoundIdx] = useState(0);
  const currentRule = selectedRules[roundIdx];
  const [rows, setRows] = useState<RowData[]>(() =>
    generateRoundRows(selectedRules[0], rowsPerRound)
  );
  const [unlockedCount, setUnlockedCount] = useState(2); // Row 0 solved, Row 1 active
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [correctPicks, setCorrectPicks] = useState(0);
  const [banner, setBanner] = useState<string | null>(null);

  const handleCardPick = (rowIdx: number, cardIdx: number) => {
    const row = rows[rowIdx];
    if (!row || row.solved || row.wrongPicked.includes(cardIdx)) return;

    if (cardIdx === row.correctIdx) {
      sound.correct();
      const nextCorrect = correctPicks + 1;
      setCorrectPicks(nextCorrect);
      const pts = row.wrongPicked.length === 0 ? 55 : 25;
      const nextScore = score + pts;
      setScore(nextScore);

      const nextRows = rows.map((r, i) => (i === rowIdx ? { ...r, solved: true } : r));
      setRows(nextRows);

      // Unlock next row if this was the frontier row
      const nextUnlocked = rowIdx + 1 >= unlockedCount ? Math.min(rows.length, unlockedCount + 1) : unlockedCount;
      setUnlockedCount(nextUnlocked);

      if (nextRows.every((r) => r.solved)) {
        if (roundIdx + 1 >= TOTAL_ROUNDS) {
          const totalAttempts = nextCorrect + mistakes;
          const acc = totalAttempts > 0 ? nextCorrect / totalAttempts : 1;
          onFinish({
            score: nextScore + 100,
            accuracy: acc,
            levelReached: TOTAL_ROUNDS,
            mistakes,
            summary: `Deduced all ${TOTAL_ROUNDS} hidden rules! Last rule: "${currentRule.label}".`,
            metrics: [
              { label: 'Rules Deduced', value: `${TOTAL_ROUNDS}/${TOTAL_ROUNDS}` },
              { label: 'Elimination Errors', value: `${mistakes}` },
            ],
          });
        } else {
          setBanner(`Rule deduced: "${currentRule.label}"! Next rule loading...`);
          window.setTimeout(() => {
            const nr = roundIdx + 1;
            setRoundIdx(nr);
            setRows(generateRoundRows(selectedRules[nr], rowsPerRound));
            setUnlockedCount(2);
            setBanner(null);
          }, 950);
        }
      }
    } else {
      sound.wrong();
      setMistakes((m) => m + 1);
      setRows((prev) =>
        prev.map((r, i) =>
          i === rowIdx ? { ...r, wrongPicked: [...r.wrongPicked, cardIdx] } : r
        )
      );
      // Also advance frontier so player can gather more evidence if they want
      if (rowIdx + 1 >= unlockedCount && unlockedCount < rows.length) {
        setUnlockedCount((u) => u + 1);
      }
    }
  };

  return (
    <div>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Secret Rule</span>
          <span className="hud-val">
            {roundIdx + 1} / {TOTAL_ROUNDS}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-val" style={{ color: '#a855f7' }}>
            {score}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Wrong Picks</span>
          <span className="hud-val">{mistakes}</span>
        </div>
      </div>

      <div className="game-stage" style={{ gap: 12, justifyContent: 'flex-start' }}>
        <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)', textAlign: 'center' }}>
          Exactly <strong style={{ color: 'var(--text)' }}>one card per row</strong> follows the hidden
          rule. Row 1 is your green clue!
        </div>

        <div
          style={{
            width: '100%',
            maxWidth: 540,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          {rows.slice(0, unlockedCount).map((row, rIdx) => {
            const hasErrors = row.wrongPicked.length > 0;
            const compact = row.solved && rIdx > 0 && !hasErrors ? false : hasErrors && !row.solved;

            return (
              <div
                key={rIdx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: compact ? '6px 10px' : '10px 12px',
                  borderRadius: 4,
                  background: '#0a1020',
                  border: '1px solid var(--border)',
                  opacity: row.solved && rIdx > 0 ? 0.68 : 1,
                }}
              >
                <span style={{ fontSize: '0.74rem', color: 'var(--text-dim)', minWidth: 38 }}>
                  Row {rIdx + 1}
                </span>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, flex: 1 }}>
                  {row.cards.map((card, cIdx) => {
                    const isGreen = row.solved && cIdx === row.correctIdx;
                    const isRed = row.wrongPicked.includes(cIdx);
                    return (
                      <button
                        key={cIdx}
                        onClick={() => handleCardPick(rIdx, cIdx)}
                        disabled={row.solved || isRed}
                        style={{
                          height: compact ? 42 : 58,
                          borderRadius: 4,
                          background: isGreen
                            ? 'rgba(16,185,129,0.16)'
                            : isRed
                            ? 'rgba(239,68,68,0.14)'
                            : '#141e36',
                          border: isGreen
                            ? '2px solid #10b981'
                            : isRed
                            ? '2px solid #ef4444'
                            : '1px solid var(--border-strong)',
                          display: 'grid',
                          placeItems: 'center',
                        }}
                      >
                        <CardVisual card={card} compact={compact} />
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {banner && <div className="feedback-banner feedback-good">{banner}</div>}
      </div>
    </div>
  );
};
