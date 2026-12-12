import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Lightbulb, RotateCcw, RotateCw } from 'lucide-react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { randInt } from '../../utils/gameHelpers';

type Cell = [number, number];

interface PieceDef {
  id: string;
  color: string;
  /** Base shape coordinates normalized to (0,0) top-left */
  baseCells: Cell[];
  /** Target top-left cell in board when placed at targetRot=0 */
  solutionOrigin: Cell;
}

interface MosaicLevel {
  rows: number;
  cols: number;
  pieces: PieceDef[];
}

const PIECE_COLORS = ['#38bdf8', '#a855f7', '#10b981', '#ec4899', '#eab308', '#6366f1'];

const LEVELS: MosaicLevel[] = [
  {
    rows: 3,
    cols: 3,
    pieces: [
      {
        id: 'A',
        color: PIECE_COLORS[0],
        baseCells: [
          [0, 0],
          [1, 0],
          [1, 1],
        ],
        solutionOrigin: [0, 0],
      },
      {
        id: 'B',
        color: PIECE_COLORS[1],
        baseCells: [
          [0, 0],
          [0, 1],
          [1, 1],
        ],
        solutionOrigin: [0, 1],
      },
      {
        id: 'C',
        color: PIECE_COLORS[2],
        baseCells: [
          [0, 0],
          [0, 1],
          [0, 2],
        ],
        solutionOrigin: [2, 0],
      },
    ],
  },
  {
    rows: 4,
    cols: 4,
    pieces: [
      {
        id: 'A',
        color: PIECE_COLORS[0],
        baseCells: [
          [0, 0],
          [0, 1],
          [0, 2],
          [1, 0],
        ],
        solutionOrigin: [0, 0],
      },
      {
        id: 'B',
        color: PIECE_COLORS[1],
        baseCells: [
          [0, 1],
          [1, 0],
          [1, 1],
          [2, 1],
        ],
        solutionOrigin: [0, 2],
      },
      {
        id: 'C',
        color: PIECE_COLORS[2],
        baseCells: [
          [0, 1],
          [1, 0],
          [1, 1],
          [2, 0],
        ],
        solutionOrigin: [1, 0],
      },
      {
        id: 'D',
        color: PIECE_COLORS[3],
        baseCells: [
          [0, 1],
          [1, 0],
          [1, 1],
          [1, 2],
        ],
        solutionOrigin: [2, 1],
      },
    ],
  },
  {
    rows: 4,
    cols: 5,
    pieces: [
      {
        id: 'A',
        color: PIECE_COLORS[0],
        baseCells: [
          [0, 0],
          [0, 1],
          [0, 2],
          [1, 0],
        ],
        solutionOrigin: [0, 0],
      },
      {
        id: 'B',
        color: PIECE_COLORS[1],
        baseCells: [
          [0, 1],
          [0, 2],
          [1, 0],
          [1, 1],
        ],
        solutionOrigin: [0, 2],
      },
      {
        id: 'C',
        color: PIECE_COLORS[2],
        baseCells: [
          [0, 1],
          [1, 0],
          [1, 1],
          [2, 0],
        ],
        solutionOrigin: [1, 0],
      },
      {
        id: 'D',
        color: PIECE_COLORS[3],
        baseCells: [
          [0, 1],
          [1, 0],
          [1, 1],
          [2, 1],
        ],
        solutionOrigin: [1, 3],
      },
      {
        id: 'E',
        color: PIECE_COLORS[4],
        baseCells: [
          [0, 1],
          [1, 0],
          [1, 1],
          [1, 2],
        ],
        solutionOrigin: [2, 1],
      },
    ],
  },
  {
    rows: 5,
    cols: 5,
    pieces: [
      {
        id: 'A',
        color: PIECE_COLORS[0],
        baseCells: [
          [0, 0],
          [0, 1],
          [0, 2],
          [1, 0],
          [2, 0],
        ],
        solutionOrigin: [0, 0],
      },
      {
        id: 'B',
        color: PIECE_COLORS[1],
        baseCells: [
          [0, 1],
          [0, 2],
          [1, 0],
          [1, 1],
          [1, 2],
        ],
        solutionOrigin: [0, 2],
      },
      {
        id: 'C',
        color: PIECE_COLORS[2],
        baseCells: [
          [0, 0],
          [1, 0],
          [1, 1],
          [2, 0],
        ],
        solutionOrigin: [1, 1],
      },
      {
        id: 'D',
        color: PIECE_COLORS[3],
        baseCells: [
          [0, 1],
          [1, 0],
          [1, 1],
          [2, 1],
        ],
        solutionOrigin: [2, 2],
      },
      {
        id: 'E',
        color: PIECE_COLORS[4],
        baseCells: [
          [0, 0],
          [1, 0],
          [1, 1],
          [1, 2],
        ],
        solutionOrigin: [3, 0],
      },
      {
        id: 'F',
        color: PIECE_COLORS[5],
        baseCells: [
          [0, 0],
          [1, 0],
          [2, 0],
        ],
        solutionOrigin: [2, 4],
      },
    ],
  },
];

function rotateCells(cells: Cell[], rot: number): Cell[] {
  let cur = cells.map(([r, c]) => [r, c] as Cell);
  const steps = ((rot % 4) + 4) % 4;
  for (let s = 0; s < steps; s++) {
    cur = cur.map(([r, c]) => [c, -r] as Cell);
  }
  const minR = Math.min(...cur.map(([r]) => r));
  const minC = Math.min(...cur.map(([, c]) => c));
  return cur.map(([r, c]) => [r - minR, c - minC] as Cell);
}

function shapeKey(cells: Cell[]): string {
  return [...cells]
    .sort((a, b) => a[0] - b[0] || a[1] - b[1])
    .map(([r, c]) => `${r},${c}`)
    .join('|');
}

interface PieceState {
  rot: number;
  initialRot: number;
  placedAt: Cell | null;
}

export const Masterpiece: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const startIdx = initialTier >= 6 ? 2 : initialTier >= 3 ? 1 : 0;
  const [levelIdx, setLevelIdx] = useState(startIdx);
  const level = LEVELS[levelIdx];

  const initPieces = useCallback((lvl: MosaicLevel) => {
    const map: Record<string, PieceState> = {};
    lvl.pieces.forEach((p, idx) => {
      const r0 = ((idx + randInt(1, 3)) % 3) + 1; // 1, 2, or 3 quarter turns from solved
      map[p.id] = { rot: r0, initialRot: r0, placedAt: null };
    });
    return map;
  }, []);

  const [pieceStates, setPieceStates] = useState<Record<string, PieceState>>(() =>
    initPieces(LEVELS[startIdx])
  );
  const [selectedId, setSelectedId] = useState<string>(LEVELS[startIdx].pieces[0].id);
  const [rotationsUsed, setRotationsUsed] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [totalScore, setTotalScore] = useState(0);
  const [totalRotUsed, setTotalRotUsed] = useState(0);
  const [totalOptimalRot, setTotalOptimalRot] = useState(0);
  const [hoverCell, setHoverCell] = useState<Cell | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const optimalRotThisLevel = useMemo(() => {
    return level.pieces.reduce((sum, p) => {
      const targetKey = shapeKey(p.baseCells);
      const st = pieceStates[p.id];
      const initR = st?.initialRot ?? 0;
      let best = 4;
      for (let delta = 0; delta < 4; delta++) {
        if (shapeKey(rotateCells(p.baseCells, initR + delta)) === targetKey) {
          best = Math.min(best, delta, 4 - delta);
        }
      }
      return sum + best;
    }, 0);
  }, [level, pieceStates]);

  const occupiedMap = useMemo(() => {
    const occ = new Map<string, string>();
    for (const p of level.pieces) {
      const st = pieceStates[p.id];
      if (!st?.placedAt) continue;
      const cells = rotateCells(p.baseCells, st.rot);
      for (const [dr, dc] of cells) {
        occ.set(`${st.placedAt[0] + dr},${st.placedAt[1] + dc}`, p.id);
      }
    }
    return occ;
  }, [level, pieceStates]);

  const rotateSelected = useCallback(
    (dir: 1 | -1) => {
      if (!selectedId) return;
      sound.click();
      setRotationsUsed((r) => r + 1);
      setPieceStates((prev) => {
        const cur = prev[selectedId];
        if (!cur) return prev;
        return {
          ...prev,
          [selectedId]: {
            ...cur,
            rot: (cur.rot + dir + 4) % 4,
            placedAt: null, // Lift off board when rotating
          },
        };
      });
    },
    [selectedId]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'q' || e.key === 'Q' || e.key === 'ArrowLeft') {
        e.preventDefault();
        rotateSelected(-1);
      } else if (e.key === 'e' || e.key === 'E' || e.key === 'r' || e.key === 'R' || e.key === 'ArrowRight') {
        e.preventDefault();
        rotateSelected(1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [rotateSelected]);

  const canPlaceAt = (pieceId: string, origin: Cell, rot: number) => {
    const p = level.pieces.find((x) => x.id === pieceId);
    if (!p) return false;
    const cells = rotateCells(p.baseCells, rot);
    for (const [dr, dc] of cells) {
      const rr = origin[0] + dr;
      const cc = origin[1] + dc;
      if (rr < 0 || rr >= level.rows || cc < 0 || cc >= level.cols) return false;
      const existing = occupiedMap.get(`${rr},${cc}`);
      if (existing && existing !== pieceId) return false;
    }
    return true;
  };

  const handleBoardCellClick = (r: number, c: number) => {
    const occupant = occupiedMap.get(`${r},${c}`);
    if (occupant && occupant !== selectedId) {
      sound.click();
      setSelectedId(occupant);
      return;
    }
    if (occupant === selectedId) {
      // Lift placed piece back to tray
      sound.click();
      setPieceStates((prev) => ({
        ...prev,
        [selectedId]: { ...prev[selectedId], placedAt: null },
      }));
      return;
    }

    const st = pieceStates[selectedId];
    if (!st) return;

    if (!canPlaceAt(selectedId, [r, c], st.rot)) {
      sound.wrong();
      setFeedback('Piece does not fit there — try rotating or picking another top-left anchor.');
      return;
    }

    sound.correct();
    setFeedback(null);
    const nextStates = {
      ...pieceStates,
      [selectedId]: { ...st, placedAt: [r, c] as Cell },
    };
    setPieceStates(nextStates);

    // Check if whole mosaic is filled
    const totalNeeded = level.rows * level.cols;
    let filledCount = 0;
    for (const p of level.pieces) {
      if (nextStates[p.id]?.placedAt) filledCount += p.baseCells.length;
    }

    if (filledCount === totalNeeded) {
      const nextRotSum = totalRotUsed + rotationsUsed;
      const nextOptSum = totalOptimalRot + optimalRotThisLevel;
      const efficiency = Math.min(1, (optimalRotThisLevel + 1) / (rotationsUsed + 1));
      const lvlScore = Math.round(180 + levelIdx * 45 + efficiency * 90);
      const nextTotalScore = totalScore + lvlScore;

      setTotalRotUsed(nextRotSum);
      setTotalOptimalRot(nextOptSum);
      setTotalScore(nextTotalScore);

      if (levelIdx + 1 >= LEVELS.length) {
        const overallAcc = Math.max(
          0.35,
          Math.min(1, (nextOptSum + 4) / (nextRotSum + 4) - hintsUsed * 0.08)
        );
        onFinish({
          score: nextTotalScore,
          accuracy: overallAcc,
          levelReached: LEVELS.length,
          summary: `Completed all ${LEVELS.length} mosaics with ${nextRotSum} rotations (optimal ${nextOptSum}).`,
          metrics: [
            { label: 'Rotations Used', value: `${nextRotSum}` },
            { label: 'Optimal Rotations', value: `${nextOptSum}` },
            { label: 'Hints Used', value: `${hintsUsed}` },
          ],
        });
      } else {
        setFeedback(`Mosaic ${levelIdx + 1} complete! (+${lvlScore} pts)`);
        window.setTimeout(() => {
          const nextLvl = LEVELS[levelIdx + 1];
          setLevelIdx((i) => i + 1);
          setPieceStates(initPieces(nextLvl));
          setSelectedId(nextLvl.pieces[0].id);
          setRotationsUsed(0);
          setFeedback(null);
        }, 700);
      }
    } else {
      // Auto-select next unplaced piece
      const nextUnplaced = level.pieces.find((p) => p.id !== selectedId && !nextStates[p.id].placedAt);
      if (nextUnplaced) setSelectedId(nextUnplaced.id);
    }
  };

  const handleHint = () => {
    const unplaced = level.pieces.find((p) => !pieceStates[p.id]?.placedAt);
    if (!unplaced) return;
    sound.click();
    setHintsUsed((h) => h + 1);
    setSelectedId(unplaced.id);
    setPieceStates((prev) => ({
      ...prev,
      [unplaced.id]: {
        ...prev[unplaced.id],
        rot: 0,
        placedAt: unplaced.solutionOrigin,
      },
    }));
    setFeedback(`Placed piece ${unplaced.id} into its mosaic home.`);
  };

  // Preview cells if hovering over board with selected unplaced piece
  const previewSet = useMemo(() => {
    const set = new Set<string>();
    if (!hoverCell || !selectedId) return { set, valid: false };
    const st = pieceStates[selectedId];
    const p = level.pieces.find((x) => x.id === selectedId);
    if (!st || !p || st.placedAt) return { set, valid: false };
    const valid = canPlaceAt(selectedId, hoverCell, st.rot);
    for (const [dr, dc] of rotateCells(p.baseCells, st.rot)) {
      set.add(`${hoverCell[0] + dr},${hoverCell[1] + dc}`);
    }
    return { set, valid };
  }, [hoverCell, selectedId, pieceStates, level, occupiedMap]);

  return (
    <div>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Mosaic</span>
          <span className="hud-val">
            {levelIdx + 1} / {LEVELS.length}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Rotations</span>
          <span className="hud-val">
            {rotationsUsed} <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>(opt {optimalRotThisLevel})</span>
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-val" style={{ color: '#a855f7' }}>
            {totalScore}
          </span>
        </div>
      </div>

      <div className="game-stage" style={{ gap: 18 }}>
        {/* Mosaic Grid */}
        <div
          onMouseLeave={() => setHoverCell(null)}
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${level.cols}, 54px)`,
            gridTemplateRows: `repeat(${level.rows}, 54px)`,
            gap: 4,
            padding: 10,
            background: '#080e1f',
            borderRadius: 6,
            border: '2px solid rgba(148,163,184,0.25)',
          }}
        >
          {Array.from({ length: level.rows }).map((_, r) =>
            Array.from({ length: level.cols }).map((__, c) => {
              const key = `${r},${c}`;
              const occId = occupiedMap.get(key);
              const occPiece = level.pieces.find((p) => p.id === occId);
              const isSelectedOcc = occId === selectedId;
              const isPreview = previewSet.set.has(key);

              return (
                <button
                  key={key}
                  onMouseEnter={() => setHoverCell([r, c])}
                  onClick={() => handleBoardCellClick(r, c)}
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: 8,
                    background: occPiece
                      ? isSelectedOcc
                        ? '#f97316'
                        : occPiece.color
                      : isPreview
                      ? previewSet.valid
                        ? 'rgba(249,115,22,0.45)'
                        : 'rgba(239,68,68,0.4)'
                      : 'rgba(255,255,255,0.05)',
                    border: isSelectedOcc
                      ? '2px solid #fdba74'
                      : occPiece
                      ? '1px solid rgba(255,255,255,0.35)'
                      : '1px dashed rgba(148,163,184,0.22)',
                    fontWeight: 800,
                    color: '#0f172a',
                  }}
                >
                  {occPiece ? occPiece.id : ''}
                </button>
              );
            })
          )}
        </div>

        {/* Piece Tray */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
          {level.pieces.map((p) => {
            const st = pieceStates[p.id];
            const cells = rotateCells(p.baseCells, st.rot);
            const maxR = Math.max(...cells.map(([r]) => r)) + 1;
            const maxC = Math.max(...cells.map(([, c]) => c)) + 1;
            const isSelected = selectedId === p.id;
            const isPlaced = st.placedAt !== null;

            return (
              <button
                key={p.id}
                onClick={() => {
                  sound.click();
                  setSelectedId(p.id);
                }}
                style={{
                  padding: 10,
                  borderRadius: 4,
                  background: isSelected ? 'rgba(249,115,22,0.16)' : '#0d152a',
                  border: isSelected
                    ? '2px solid #f97316'
                    : isPlaced
                    ? '1px solid rgba(16,185,129,0.45)'
                    : '1px solid var(--border)',
                  opacity: isPlaced ? 0.5 : 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: `repeat(${maxC}, 16px)`,
                    gridTemplateRows: `repeat(${maxR}, 16px)`,
                    gap: 2,
                  }}
                >
                  {Array.from({ length: maxR }).map((_, r) =>
                    Array.from({ length: maxC }).map((__, c) => {
                      const has = cells.some(([cr, cc]) => cr === r && cc === c);
                      return (
                        <div
                          key={`${r},${c}`}
                          style={{
                            width: 16,
                            height: 16,
                            borderRadius: 3,
                            background: has
                              ? isSelected
                                ? '#f97316'
                                : p.color
                              : 'transparent',
                          }}
                        />
                      );
                    })
                  )}
                </div>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                  {p.id} {isPlaced ? '✓' : ''}
                </span>
              </button>
            );
          })}
        </div>

        {/* Rotation & Help Controls */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button className="btn btn-secondary" onClick={() => rotateSelected(-1)}>
            <RotateCcw size={16} /> Rotate Left (Q)
          </button>
          <button className="btn btn-secondary" onClick={() => rotateSelected(1)}>
            <RotateCw size={16} /> Rotate Right (E)
          </button>
          <button className="btn btn-secondary" onClick={handleHint}>
            <Lightbulb size={16} /> Hint
          </button>
        </div>

        {feedback && <div className="feedback-banner feedback-info">{feedback}</div>}
      </div>
    </div>
  );
};
