import React, { useEffect, useState } from 'react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { randInt, shuffle } from '../../utils/gameHelpers';

type BumperType = '/' | '\\';
type EdgeSide = 'T' | 'B' | 'L' | 'R';

interface PinballPuzzle {
  size: number;
  bumpers: Map<string, BumperType>;
  entry: { side: EdgeSide; idx: number };
  expectedExit: { side: EdgeSide; idx: number };
  trace: Array<[number, number]>;
}

function simulatePinball(
  size: number,
  bumpers: Map<string, BumperType>,
  entry: { side: EdgeSide; idx: number }
) {
  let r = entry.side === 'T' ? 0 : entry.side === 'B' ? size - 1 : entry.idx;
  let c = entry.side === 'L' ? 0 : entry.side === 'R' ? size - 1 : entry.idx;
  let dr = entry.side === 'T' ? 1 : entry.side === 'B' ? -1 : 0;
  let dc = entry.side === 'L' ? 1 : entry.side === 'R' ? -1 : 0;

  const trace: Array<[number, number]> = [];
  let guard = 0;

  while (r >= 0 && r < size && c >= 0 && c < size && guard < 100) {
    guard++;
    trace.push([r, c]);
    const b = bumpers.get(`${r},${c}`);
    if (b === '/') {
      // (dr, dc) -> (-dc, -dr)
      [dr, dc] = [-dc, -dr];
    } else if (b === '\\') {
      // (dr, dc) -> (dc, dr)
      [dr, dc] = [dc, dr];
    }
    r += dr;
    c += dc;
  }

  let exitSide: EdgeSide = 'T';
  let exitIdx = 0;
  if (r < 0) {
    exitSide = 'T';
    exitIdx = c;
  } else if (r >= size) {
    exitSide = 'B';
    exitIdx = c;
  } else if (c < 0) {
    exitSide = 'L';
    exitIdx = r;
  } else {
    exitSide = 'R';
    exitIdx = r;
  }

  return { expectedExit: { side: exitSide, idx: exitIdx }, trace };
}

function generatePinball(round: number): PinballPuzzle {
  const size = round <= 2 ? 4 : round <= 4 ? 5 : 6;
  const numBumpers = Math.min(size * size - 3, 2 + round);
  const allCoords = shuffle(
    Array.from({ length: size * size }, (_, i) => [Math.floor(i / size), i % size] as [number, number])
  );
  const bumpers = new Map<string, BumperType>();
  for (let i = 0; i < numBumpers; i++) {
    const [r, c] = allCoords[i];
    bumpers.set(`${r},${c}`, Math.random() < 0.5 ? '/' : '\\');
  }

  const sides: EdgeSide[] = ['T', 'B', 'L', 'R'];
  // Try entries until we find one hitting at least 2 bumpers so it's interesting
  for (let attempt = 0; attempt < 25; attempt++) {
    const entry = {
      side: sides[randInt(0, 3)],
      idx: randInt(0, size - 1),
    };
    const sim = simulatePinball(size, bumpers, entry);
    const hits = sim.trace.filter(([r, c]) => bumpers.has(`${r},${c}`)).length;
    if (hits >= Math.min(2, round)) {
      return { size, bumpers, entry, ...sim };
    }
  }

  const entry = { side: 'L' as EdgeSide, idx: 1 };
  const sim = simulatePinball(size, bumpers, entry);
  return { size, bumpers, entry, ...sim };
}

export const PinballRecall: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const TOTAL_LAUNCHES = 6;
  const tierBoost = Math.floor((initialTier - 1) / 2);
  const [launch, setLaunch] = useState(1);
  const [puzzle, setPuzzle] = useState<PinballPuzzle>(() => generatePinball(1 + tierBoost));
  const [phase, setPhase] = useState<'memorize' | 'predict' | 'reveal'>('memorize');
  const [chosenExit, setChosenExit] = useState<{ side: EdgeSide; idx: number } | null>(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  useEffect(() => {
    if (phase !== 'memorize') return;
    const ms = Math.max(1400, 2200 + puzzle.bumpers.size * 220 - (initialTier - 1) * 140);
    const id = window.setTimeout(() => setPhase('predict'), ms);
    return () => window.clearTimeout(id);
  }, [phase, puzzle, initialTier]);

  const handleExitClick = (side: EdgeSide, idx: number) => {
    if (phase !== 'predict') return;
    setChosenExit({ side, idx });
    setPhase('reveal');

    const isRight = side === puzzle.expectedExit.side && idx === puzzle.expectedExit.idx;
    if (isRight) sound.correct();
    else sound.wrong();

    const nextScore = score + (isRight ? 175 + launch * 20 : 25);
    const nextCorrect = correctCount + (isRight ? 1 : 0);
    setScore(nextScore);
    setCorrectCount(nextCorrect);

    window.setTimeout(() => {
      if (launch >= TOTAL_LAUNCHES) {
        onFinish({
          score: nextScore,
          accuracy: nextCorrect / TOTAL_LAUNCHES,
          levelReached: puzzle.size - 2,
          mistakes: TOTAL_LAUNCHES - nextCorrect,
          summary: `Predicted ${nextCorrect} of ${TOTAL_LAUNCHES} hidden pinball trajectories!`,
          metrics: [
            { label: 'Correct Exits', value: `${nextCorrect}/${TOTAL_LAUNCHES}` },
            { label: 'Max Grid', value: `${puzzle.size}×${puzzle.size}` },
          ],
        });
      } else {
        const nl = launch + 1;
        setLaunch(nl);
        setPuzzle(generatePinball(nl + tierBoost));
        setChosenExit(null);
        setPhase('memorize');
      }
    }, 1300);
  };

  const renderExitBtn = (side: EdgeSide, idx: number) => {
    const isEntry = puzzle.entry.side === side && puzzle.entry.idx === idx;
    const isExpected =
      phase === 'reveal' &&
      puzzle.expectedExit.side === side &&
      puzzle.expectedExit.idx === idx;
    const isChosenWrong =
      phase === 'reveal' &&
      chosenExit?.side === side &&
      chosenExit?.idx === idx &&
      !isExpected;

    const entryArrow = side === 'T' ? '▼' : side === 'B' ? '▲' : side === 'L' ? '▶' : '◀';

    return (
      <button
        key={`${side}-${idx}`}
        disabled={phase !== 'predict'}
        onClick={() => handleExitClick(side, idx)}
        style={{
          width: 44,
          height: 36,
          borderRadius: 8,
          background: isExpected
            ? '#10b981'
            : isChosenWrong
            ? '#ef4444'
            : isEntry
            ? '#f59e0b'
            : phase === 'predict'
            ? 'rgba(59,130,246,0.22)'
            : 'rgba(255,255,255,0.05)',
          border: isExpected
            ? '2px solid #a7f3d0'
            : isEntry
            ? '2px solid #fde047'
            : '1px solid rgba(148,163,184,0.28)',
          fontSize: '0.9rem',
          fontWeight: 800,
          color: isEntry ? '#0f172a' : '#f8fafc',
        }}
      >
        {isEntry ? entryArrow : isExpected ? '★' : '◎'}
      </button>
    );
  };

  return (
    <div>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Launch</span>
          <span className="hud-val">
            {launch} / {TOTAL_LAUNCHES}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Bumpers</span>
          <span className="hud-val">{puzzle.bumpers.size}</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-val" style={{ color: '#3b82f6' }}>
            {score}
          </span>
        </div>
      </div>

      <div className="game-stage" style={{ gap: 14 }}>
        <div style={{ fontWeight: 700, fontSize: '0.96rem', color: '#93c5fd' }}>
          {phase === 'memorize'
            ? 'Memorize the angled bumpers before they hide!'
            : phase === 'predict'
            ? 'Where will the orange ball exit? Click a perimeter ◎ slot!'
            : chosenExit?.side === puzzle.expectedExit.side &&
              chosenExit?.idx === puzzle.expectedExit.idx
            ? 'Bullseye trajectory!'
            : 'See the revealed bounce path!'}
        </div>

        {/* Grid with Perimeter Slots */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
          {/* Top Edge */}
          <div style={{ display: 'flex', gap: 6 }}>
            {Array.from({ length: puzzle.size }).map((_, c) => renderExitBtn('T', c))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {/* Left Edge */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {Array.from({ length: puzzle.size }).map((_, r) => renderExitBtn('L', r))}
            </div>

            {/* Inner Pinball Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${puzzle.size}, 48px)`,
                gridTemplateRows: `repeat(${puzzle.size}, 48px)`,
                gap: 4,
                padding: 8,
                background: '#091225',
                borderRadius: 6,
                border: '2px solid rgba(59,130,246,0.3)',
              }}
            >
              {Array.from({ length: puzzle.size }).map((_, r) =>
                Array.from({ length: puzzle.size }).map((__, c) => {
                  const bumper = puzzle.bumpers.get(`${r},${c}`);
                  const inTrace =
                    phase === 'reveal' && puzzle.trace.some(([tr, tc]) => tr === r && tc === c);
                  const showBumpers = phase === 'memorize' || phase === 'reveal';

                  return (
                    <div
                      key={`${r},${c}`}
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 8,
                        background: inTrace ? 'rgba(245,158,11,0.22)' : '#121e3a',
                        border: inTrace ? '1px solid #f59e0b' : '1px solid rgba(148,163,184,0.14)',
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      {showBumpers && bumper && (
                        <svg width="36" height="36" viewBox="0 0 36 36">
                          {bumper === '/' ? (
                            <line
                              x1="6"
                              y1="30"
                              x2="30"
                              y2="6"
                              stroke="#38bdf8"
                              strokeWidth="5"
                              strokeLinecap="round"
                            />
                          ) : (
                            <line
                              x1="6"
                              y1="6"
                              x2="30"
                              y2="30"
                              stroke="#a855f7"
                              strokeWidth="5"
                              strokeLinecap="round"
                            />
                          )}
                        </svg>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Right Edge */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {Array.from({ length: puzzle.size }).map((_, r) => renderExitBtn('R', r))}
            </div>
          </div>

          {/* Bottom Edge */}
          <div style={{ display: 'flex', gap: 6 }}>
            {Array.from({ length: puzzle.size }).map((_, c) => renderExitBtn('B', c))}
          </div>
        </div>

        {phase === 'memorize' && (
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => {
              sound.click();
              setPhase('predict');
            }}
          >
            Ready — Hide Bumpers
          </button>
        )}
      </div>
    </div>
  );
};
