import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Lightbulb, RotateCcw, RotateCw } from 'lucide-react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { randInt } from '../../utils/gameHelpers';

type Pt = [number, number];

interface PolyPieceDef {
  id: string;
  label: string;
  color: string;
  /** Target polygon vertices relative to board center (0, 0) */
  targetVerts: Pt[];
  /** Initial scattered tray position relative to board center */
  trayOffset: Pt;
}

interface PolygonPuzzle {
  title: string;
  rotStepDeg: 60 | 90;
  outlineVerts: Pt[];
  pieces: PolyPieceDef[];
}

const CENTER_X = 280;
const CENTER_Y = 175;

function hexPt(r: number, deg: number): Pt {
  const rad = (deg * Math.PI) / 180;
  return [Number((Math.cos(rad) * r).toFixed(2)), Number((Math.sin(rad) * r).toFixed(2))];
}

const R = 88;
const HV0 = hexPt(R, 0);
const HV1 = hexPt(R, 60);
const HV2 = hexPt(R, 120);
const HV3 = hexPt(R, 180);
const HV4 = hexPt(R, 240);
const HV5 = hexPt(R, 300);
const H_PEAK: Pt = [0, Number((-R * Math.sqrt(3)).toFixed(2))];

const PUZZLES: PolygonPuzzle[] = [
  {
    title: 'Hexagon Inlay',
    rotStepDeg: 60,
    outlineVerts: [HV0, HV1, HV2, HV3, HV4, HV5],
    pieces: [
      {
        id: 'trap',
        label: 'Trapezoid',
        color: '#38bdf8',
        targetVerts: [HV3, HV4, HV5, HV0],
        trayOffset: [-185, -75],
      },
      {
        id: 'tri',
        label: 'Triangle',
        color: '#a78bfa',
        targetVerts: [[0, 0], HV3, HV2],
        trayOffset: [185, -70],
      },
      {
        id: 'rhom',
        label: 'Rhombus',
        color: '#34d399',
        targetVerts: [[0, 0], HV2, HV1, HV0],
        trayOffset: [185, 72],
      },
    ],
  },
  {
    title: 'Keystone Trapezoid',
    rotStepDeg: 90,
    outlineVerts: [
      [-120, 56],
      [120, 56],
      [60, -64],
      [-60, -64],
    ],
    pieces: [
      {
        id: 'tri-l',
        label: 'Left Wing',
        color: '#38bdf8',
        targetVerts: [
          [-120, 56],
          [-60, 56],
          [-60, -64],
        ],
        trayOffset: [-190, -78],
      },
      {
        id: 'tri-ul',
        label: 'Upper Wedge',
        color: '#f472b6',
        targetVerts: [
          [-60, -64],
          [0, -64],
          [-60, 56],
        ],
        trayOffset: [-185, 76],
      },
      {
        id: 'para',
        label: 'Parallelogram',
        color: '#a78bfa',
        targetVerts: [
          [-60, 56],
          [0, 56],
          [60, -64],
          [0, -64],
        ],
        trayOffset: [190, -74],
      },
      {
        id: 'tri-r',
        label: 'Right Fin',
        color: '#34d399',
        targetVerts: [
          [0, 56],
          [120, 56],
          [60, -64],
        ],
        trayOffset: [188, 76],
      },
    ],
  },
  {
    title: 'Crown Shield',
    rotStepDeg: 60,
    outlineVerts: [HV0, HV1, HV2, HV3, HV4, H_PEAK, HV5],
    pieces: [
      {
        id: 'crown',
        label: 'Crown',
        color: '#fbbf24',
        targetVerts: [HV4, HV5, H_PEAK],
        trayOffset: [-190, -82],
      },
      {
        id: 'para-tl',
        label: 'Parallelogram',
        color: '#38bdf8',
        targetVerts: [[0, 0], HV3, HV4, HV5],
        trayOffset: [188, -82],
      },
      {
        id: 'tri-r',
        label: 'East Wedge',
        color: '#f472b6',
        targetVerts: [[0, 0], HV5, HV0],
        trayOffset: [-195, 16],
      },
      {
        id: 'tri-bl',
        label: 'West Wedge',
        color: '#a78bfa',
        targetVerts: [[0, 0], HV2, HV3],
        trayOffset: [195, 18],
      },
      {
        id: 'rhom-br',
        label: 'Base Rhombus',
        color: '#34d399',
        targetVerts: [[0, 0], HV0, HV1, HV2],
        trayOffset: [0, 118],
      },
    ],
  },
  {
    title: 'Tangram Vault',
    rotStepDeg: 90,
    outlineVerts: [
      [-80, -80],
      [80, -80],
      [80, 80],
      [-80, 80],
    ],
    pieces: [
      {
        id: 'big-t1',
        label: 'North Triangle',
        color: '#38bdf8',
        targetVerts: [
          [-80, -80],
          [80, -80],
          [0, 0],
        ],
        trayOffset: [-185, -82],
      },
      {
        id: 'big-t2',
        label: 'West Triangle',
        color: '#a78bfa',
        targetVerts: [
          [-80, -80],
          [-80, 80],
          [0, 0],
        ],
        trayOffset: [-188, 72],
      },
      {
        id: 'med-t',
        label: 'Corner Wedge',
        color: '#fbbf24',
        targetVerts: [
          [80, 0],
          [80, 80],
          [0, 80],
        ],
        trayOffset: [188, 86],
      },
      {
        id: 'trap-e',
        label: 'East Trapezoid',
        color: '#34d399',
        targetVerts: [
          [0, 0],
          [80, -80],
          [80, 0],
          [40, 40],
        ],
        trayOffset: [188, -74],
      },
      {
        id: 'trap-s',
        label: 'South Trapezoid',
        color: '#f472b6',
        targetVerts: [
          [-80, 80],
          [0, 80],
          [40, 40],
          [0, 0],
        ],
        trayOffset: [0, 122],
      },
    ],
  },
];

function centroid(verts: Pt[]): Pt {
  const n = verts.length;
  const sx = verts.reduce((s, p) => s + p[0], 0);
  const sy = verts.reduce((s, p) => s + p[1], 0);
  return [sx / n, sy / n];
}

function rotatePoint(pt: Pt, deg: number): Pt {
  const rad = (deg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return [pt[0] * c - pt[1] * s, pt[0] * s + pt[1] * c];
}

function localVerts(targetVerts: Pt[]): Pt[] {
  const [cx, cy] = centroid(targetVerts);
  return targetVerts.map(([x, y]) => [x - cx, y - cy]);
}

function worldVerts(piece: PolyPieceDef, pos: Pt, rotDeg: number): Pt[] {
  return localVerts(piece.targetVerts).map((p) => {
    const [rx, ry] = rotatePoint(p, rotDeg);
    return [pos[0] + rx, pos[1] + ry];
  });
}

function vertsMatchTarget(world: Pt[], targetAbs: Pt[]): boolean {
  if (world.length !== targetAbs.length) return false;
  // Every vertex in world must match a vertex in targetAbs within 16px
  const used = new Set<number>();
  for (const [wx, wy] of world) {
    let bestIdx = -1;
    let bestDist = Infinity;
    targetAbs.forEach(([tx, ty], i) => {
      if (used.has(i)) return;
      const d = Math.hypot(wx - tx, wy - ty);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    });
    if (bestIdx === -1 || bestDist > 18) return false;
    used.add(bestIdx);
  }
  return true;
}

interface PieceRuntime {
  pos: Pt; // SVG workspace coordinates
  rotDeg: number;
  initialRotDeg: number;
  locked: boolean;
}

export const Masterpiece: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const startIdx = initialTier >= 6 ? 2 : initialTier >= 3 ? 1 : 0;
  const [puzzleIdx, setPuzzleIdx] = useState(startIdx);
  const puzzle = PUZZLES[puzzleIdx];

  const initRuntime = useCallback((puz: PolygonPuzzle): Record<string, PieceRuntime> => {
    const steps = 360 / puz.rotStepDeg;
    const map: Record<string, PieceRuntime> = {};
    puz.pieces.forEach((p, idx) => {
      const randStep = ((idx + randInt(1, steps - 1)) % (steps - 1)) + 1;
      const deg = randStep * puz.rotStepDeg;
      map[p.id] = {
        pos: [CENTER_X + p.trayOffset[0], CENTER_Y + p.trayOffset[1]],
        rotDeg: deg,
        initialRotDeg: deg,
        locked: false,
      };
    });
    return map;
  }, []);

  const [states, setStates] = useState<Record<string, PieceRuntime>>(() =>
    initRuntime(PUZZLES[startIdx])
  );
  const [selectedId, setSelectedId] = useState<string>(PUZZLES[startIdx].pieces[0].id);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const dragOffsetRef = useRef<Pt>([0, 0]);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [rotationsUsed, setRotationsUsed] = useState(0);
  const [totalRotUsed, setTotalRotUsed] = useState(0);
  const [totalOptimalRot, setTotalOptimalRot] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const optimalRotThisPuzzle = useMemo(() => {
    const steps = 360 / puzzle.rotStepDeg;
    return puzzle.pieces.reduce((sum, p) => {
      const st = states[p.id];
      const initR = st?.initialRotDeg ?? 0;
      const targetAbs = p.targetVerts.map(([x, y]) => [CENTER_X + x, CENTER_Y + y] as Pt);
      const targetCenter = centroid(targetAbs);
      let best = steps;
      for (let d = 0; d < steps; d++) {
        const w = worldVerts(p, targetCenter, initR + d * puzzle.rotStepDeg);
        if (vertsMatchTarget(w, targetAbs)) {
          best = Math.min(best, d, steps - d);
        }
      }
      return sum + best;
    }, 0);
  }, [puzzle, states]);

  const checkSolvedAndAdvance = useCallback(
    (nextStates: Record<string, PieceRuntime>) => {
      const allLocked = puzzle.pieces.every((p) => nextStates[p.id]?.locked);
      if (!allLocked) return;

      const nextRotSum = totalRotUsed + rotationsUsed;
      const nextOptSum = totalOptimalRot + optimalRotThisPuzzle;
      const eff = Math.min(1, (optimalRotThisPuzzle + 1) / (rotationsUsed + 1));
      const pts = Math.round(190 + puzzleIdx * 45 + eff * 95);
      const nextScore = score + pts;

      setTotalRotUsed(nextRotSum);
      setTotalOptimalRot(nextOptSum);
      setScore(nextScore);

      if (puzzleIdx + 1 >= PUZZLES.length) {
        const acc = Math.max(
          0.35,
          Math.min(1, (nextOptSum + 4) / (nextRotSum + 4) - hintsUsed * 0.08)
        );
        onFinish({
          score: nextScore,
          accuracy: acc,
          levelReached: PUZZLES.length,
          summary: `Completed all ${PUZZLES.length} polygon inlays (${nextRotSum} rotations, optimal ${nextOptSum}).`,
          metrics: [
            { label: 'Rotations Used', value: `${nextRotSum}` },
            { label: 'Optimal Rotations', value: `${nextOptSum}` },
            { label: 'Hints Used', value: `${hintsUsed}` },
          ],
        });
      } else {
        setFeedback(`${puzzle.title} complete! (+${pts} pts)`);
        window.setTimeout(() => {
          const nextIdx = puzzleIdx + 1;
          const nextPuz = PUZZLES[nextIdx];
          setPuzzleIdx(nextIdx);
          setStates(initRuntime(nextPuz));
          setSelectedId(nextPuz.pieces[0].id);
          setRotationsUsed(0);
          setFeedback(null);
        }, 800);
      }
    },
    [
      puzzle,
      totalRotUsed,
      rotationsUsed,
      totalOptimalRot,
      optimalRotThisPuzzle,
      puzzleIdx,
      score,
      hintsUsed,
      onFinish,
      initRuntime,
    ]
  );

  const rotateSelected = useCallback(
    (dir: 1 | -1) => {
      if (!selectedId) return;
      const st = states[selectedId];
      if (!st || st.locked) return;
      sound.click();
      setRotationsUsed((r) => r + 1);
      const nextDeg = (st.rotDeg + dir * puzzle.rotStepDeg + 360) % 360;
      const piece = puzzle.pieces.find((p) => p.id === selectedId)!;
      const targetAbs = piece.targetVerts.map(([x, y]) => [CENTER_X + x, CENTER_Y + y] as Pt);
      const w = worldVerts(piece, st.pos, nextDeg);
      const shouldLock = vertsMatchTarget(w, targetAbs);
      const snappedPos = shouldLock ? centroid(targetAbs) : st.pos;
      if (shouldLock) sound.correct();

      const nextStates: Record<string, PieceRuntime> = {
        ...states,
        [selectedId]: {
          ...st,
          pos: snappedPos,
          rotDeg: nextDeg,
          locked: shouldLock,
        },
      };
      setStates(nextStates);
      if (shouldLock) checkSolvedAndAdvance(nextStates);
    },
    [selectedId, states, puzzle, checkSolvedAndAdvance]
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

  const svgCoordsFromEvent = (e: React.PointerEvent<SVGElement>): Pt => {
    const svg = svgRef.current!;
    const rect = svg.getBoundingClientRect();
    return [((e.clientX - rect.left) / rect.width) * 560, ((e.clientY - rect.top) / rect.height) * 350];
  };

  const handlePiecePointerDown = (e: React.PointerEvent<SVGPolygonElement>, pieceId: string) => {
    const st = states[pieceId];
    if (!st || st.locked) return;
    e.stopPropagation();
    (e.target as Element).setPointerCapture(e.pointerId);
    sound.click();
    setSelectedId(pieceId);
    setDraggingId(pieceId);
    const [mx, my] = svgCoordsFromEvent(e);
    dragOffsetRef.current = [st.pos[0] - mx, st.pos[1] - my];
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingId) return;
    const [mx, my] = svgCoordsFromEvent(e);
    const nx = Math.max(45, Math.min(515, mx + dragOffsetRef.current[0]));
    const ny = Math.max(40, Math.min(310, my + dragOffsetRef.current[1]));
    setStates((prev) => ({
      ...prev,
      [draggingId]: { ...prev[draggingId], pos: [nx, ny] },
    }));
  };

  const handlePointerUp = () => {
    if (!draggingId) return;
    const id = draggingId;
    setDraggingId(null);
    const st = states[id];
    const piece = puzzle.pieces.find((p) => p.id === id);
    if (!st || !piece) return;

    const targetAbs = piece.targetVerts.map(([x, y]) => [CENTER_X + x, CENTER_Y + y] as Pt);
    const w = worldVerts(piece, st.pos, st.rotDeg);
    if (vertsMatchTarget(w, targetAbs)) {
      sound.correct();
      const targetCenter = centroid(targetAbs);
      const nextStates: Record<string, PieceRuntime> = {
        ...states,
        [id]: { ...st, pos: targetCenter, locked: true },
      };
      setStates(nextStates);
      setFeedback(null);
      const nextUnlocked = puzzle.pieces.find((p) => p.id !== id && !nextStates[p.id].locked);
      if (nextUnlocked) setSelectedId(nextUnlocked.id);
      checkSolvedAndAdvance(nextStates);
    }
  };

  const handleHint = () => {
    const targetPiece = puzzle.pieces.find((p) => !states[p.id]?.locked);
    if (!targetPiece) return;
    sound.click();
    setHintsUsed((h) => h + 1);
    const targetAbs = targetPiece.targetVerts.map(([x, y]) => [CENTER_X + x, CENTER_Y + y] as Pt);
    const nextStates: Record<string, PieceRuntime> = {
      ...states,
      [targetPiece.id]: {
        ...states[targetPiece.id],
        pos: centroid(targetAbs),
        rotDeg: 0,
        locked: true,
      },
    };
    setStates(nextStates);
    setSelectedId(targetPiece.id);
    setFeedback(`Snapped ${targetPiece.label} into position.`);
    checkSolvedAndAdvance(nextStates);
  };

  const outlineStr = puzzle.outlineVerts
    .map(([x, y]) => `${CENTER_X + x},${CENTER_Y + y}`)
    .join(' ');

  return (
    <div>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Inlay</span>
          <span className="hud-val">
            {puzzleIdx + 1} / {PUZZLES.length}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Rotations</span>
          <span className="hud-val">
            {rotationsUsed}{' '}
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              (opt {optimalRotThisPuzzle})
            </span>
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-val" style={{ color: '#a78bfa' }}>
            {score}
          </span>
        </div>
      </div>

      <div className="game-stage" style={{ gap: 14 }}>
        <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)', textAlign: 'center' }}>
          <strong style={{ color: '#ffffff' }}>{puzzle.title}</strong> — Drag polygon pieces into the
          silhouette. Tap to select & rotate ({puzzle.rotStepDeg}° steps).
        </div>

        <svg
          ref={svgRef}
          viewBox="0 0 560 350"
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          style={{
            width: '100%',
            maxWidth: 640,
            height: 'auto',
            background: '#0b1222',
            borderRadius: 6,
            border: '1px solid var(--border-strong)',
            touchAction: 'none',
            userSelect: 'none',
          }}
        >
          {/* Target Silhouette Frame */}
          <polygon
            points={outlineStr}
            fill="rgba(255, 255, 255, 0.04)"
            stroke="#64748b"
            strokeWidth={2}
            strokeDasharray="6 4"
          />

          {/* Subtle Guide Sub-Outlines */}
          {puzzle.pieces.map((p) => {
            const pts = p.targetVerts
              .map(([x, y]) => `${CENTER_X + x},${CENTER_Y + y}`)
              .join(' ');
            return (
              <polygon
                key={`guide-${p.id}`}
                points={pts}
                fill="none"
                stroke="rgba(148,163,184,0.14)"
                strokeWidth={1}
              />
            );
          })}

          {/* Draggable Polygons (locked rendered underneath, selected rendered on top) */}
          {[...puzzle.pieces]
            .sort((a, b) => {
              if (a.id === selectedId) return 1;
              if (b.id === selectedId) return -1;
              return (states[a.id]?.locked ? 0 : 1) - (states[b.id]?.locked ? 0 : 1);
            })
            .map((p) => {
              const st = states[p.id];
              if (!st) return null;
              const verts = worldVerts(p, st.pos, st.rotDeg);
              const ptsStr = verts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
              const isSelected = selectedId === p.id && !st.locked;

              return (
                <polygon
                  key={p.id}
                  points={ptsStr}
                  fill={p.color}
                  fillOpacity={st.locked ? 0.94 : 0.85}
                  stroke={isSelected ? '#fbbf24' : st.locked ? '#e2e8f0' : '#0f172a'}
                  strokeWidth={isSelected ? 3 : 1.8}
                  strokeLinejoin="round"
                  onPointerDown={(e) => handlePiecePointerDown(e, p.id)}
                  style={{ cursor: st.locked ? 'default' : 'grab' }}
                />
              );
            })}
        </svg>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button className="btn btn-secondary btn-sm" onClick={() => rotateSelected(-1)}>
            <RotateCcw size={15} /> Rotate Left (Q)
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => rotateSelected(1)}>
            <RotateCw size={15} /> Rotate Right (E)
          </button>
          <button className="btn btn-secondary btn-sm" onClick={handleHint}>
            <Lightbulb size={15} /> Hint
          </button>
        </div>

        {feedback && <div className="feedback-banner feedback-info">{feedback}</div>}
      </div>
    </div>
  );
};
