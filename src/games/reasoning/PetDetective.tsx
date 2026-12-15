import { Sprite } from '../../components/Sprite';
import React, { useMemo, useState } from 'react';
import { Car, Fuel, RotateCcw, Undo2 } from 'lucide-react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';

interface PetSpec {
  id: string;
  color: string;
  label: string;
  pickupNode: string;
  homeNode: string;
}

interface MapNode {
  id: string;
  x: number; // 0..100 SVG coords
  y: number;
}

interface MapEdge {
  a: string;
  b: string;
  cost: number; // fuel dots
}

interface PetLevel {
  title: string;
  startNode: string;
  fuelBuffer: number;
  nodes: MapNode[];
  edges: MapEdge[];
  pets: PetSpec[];
}

const LEVELS: PetLevel[] = [
  {
    title: 'Maple Street (2 Pets)',
    startNode: 'A',
    fuelBuffer: 2,
    nodes: [
      { id: 'A', x: 15, y: 50 },
      { id: 'B', x: 40, y: 22 },
      { id: 'C', x: 40, y: 78 },
      { id: 'D', x: 65, y: 50 },
      { id: 'E', x: 88, y: 22 },
      { id: 'F', x: 88, y: 78 },
    ],
    edges: [
      { a: 'A', b: 'B', cost: 2 },
      { a: 'A', b: 'C', cost: 2 },
      { a: 'B', b: 'D', cost: 2 },
      { a: 'C', b: 'D', cost: 2 },
      { a: 'B', b: 'E', cost: 3 },
      { a: 'D', b: 'E', cost: 2 },
      { a: 'D', b: 'F', cost: 2 },
      { a: 'C', b: 'F', cost: 3 },
    ],
    pets: [
      { id: 'dog', color: '#f59e0b', label: 'Pup', pickupNode: 'B', homeNode: 'F' },
      { id: 'cat', color: '#38bdf8', label: 'Kitty', pickupNode: 'C', homeNode: 'E' },
    ],
  },
  {
    title: 'Oakwood Park (3 Pets)',
    startNode: 'A',
    fuelBuffer: 3,
    nodes: [
      { id: 'A', x: 14, y: 22 },
      { id: 'B', x: 50, y: 18 },
      { id: 'C', x: 86, y: 22 },
      { id: 'D', x: 14, y: 76 },
      { id: 'E', x: 50, y: 50 },
      { id: 'F', x: 86, y: 76 },
      { id: 'G', x: 50, y: 82 },
    ],
    edges: [
      { a: 'A', b: 'B', cost: 2 },
      { a: 'B', b: 'C', cost: 2 },
      { a: 'A', b: 'D', cost: 3 },
      { a: 'A', b: 'E', cost: 3 },
      { a: 'B', b: 'E', cost: 2 },
      { a: 'C', b: 'F', cost: 3 },
      { a: 'E', b: 'F', cost: 2 },
      { a: 'D', b: 'G', cost: 2 },
      { a: 'E', b: 'G', cost: 2 },
      { a: 'G', b: 'F', cost: 2 },
    ],
    pets: [
      { id: 'dog', color: '#f59e0b', label: 'Pup', pickupNode: 'D', homeNode: 'C' },
      { id: 'cat', color: '#38bdf8', label: 'Kitty', pickupNode: 'B', homeNode: 'G' },
      { id: 'bun', color: '#ec4899', label: 'Bun', pickupNode: 'F', homeNode: 'A' },
    ],
  },
  {
    title: 'Harbor Loop (4 Pets)',
    startNode: 'E',
    fuelBuffer: 4,
    nodes: [
      { id: 'A', x: 14, y: 20 },
      { id: 'B', x: 50, y: 16 },
      { id: 'C', x: 86, y: 20 },
      { id: 'D', x: 14, y: 52 },
      { id: 'E', x: 50, y: 52 },
      { id: 'F', x: 86, y: 52 },
      { id: 'G', x: 24, y: 84 },
      { id: 'H', x: 76, y: 84 },
    ],
    edges: [
      { a: 'A', b: 'B', cost: 2 },
      { a: 'B', b: 'C', cost: 2 },
      { a: 'A', b: 'D', cost: 2 },
      { a: 'B', b: 'E', cost: 2 },
      { a: 'C', b: 'F', cost: 2 },
      { a: 'D', b: 'E', cost: 2 },
      { a: 'E', b: 'F', cost: 2 },
      { a: 'D', b: 'G', cost: 2 },
      { a: 'E', b: 'G', cost: 3 },
      { a: 'E', b: 'H', cost: 3 },
      { a: 'F', b: 'H', cost: 2 },
      { a: 'G', b: 'H', cost: 3 },
    ],
    pets: [
      { id: 'dog', color: '#f59e0b', label: 'Pup', pickupNode: 'A', homeNode: 'H' },
      { id: 'cat', color: '#38bdf8', label: 'Kitty', pickupNode: 'C', homeNode: 'G' },
      { id: 'bun', color: '#ec4899', label: 'Bun', pickupNode: 'G', homeNode: 'B' },
      { id: 'bird', color: '#10b981', label: 'Parrot', pickupNode: 'F', homeNode: 'D' },
    ],
  },
  {
    title: 'Downtown Rush (5 Pets, 4-Slot Car!)',
    startNode: 'E',
    fuelBuffer: 4,
    nodes: [
      { id: 'A', x: 14, y: 18 },
      { id: 'B', x: 50, y: 16 },
      { id: 'C', x: 86, y: 18 },
      { id: 'D', x: 14, y: 50 },
      { id: 'E', x: 50, y: 50 },
      { id: 'F', x: 86, y: 50 },
      { id: 'G', x: 14, y: 84 },
      { id: 'H', x: 50, y: 84 },
      { id: 'I', x: 86, y: 84 },
    ],
    edges: [
      { a: 'A', b: 'B', cost: 2 },
      { a: 'B', b: 'C', cost: 2 },
      { a: 'A', b: 'D', cost: 2 },
      { a: 'B', b: 'E', cost: 2 },
      { a: 'C', b: 'F', cost: 2 },
      { a: 'D', b: 'E', cost: 2 },
      { a: 'E', b: 'F', cost: 2 },
      { a: 'D', b: 'G', cost: 2 },
      { a: 'E', b: 'H', cost: 2 },
      { a: 'F', b: 'I', cost: 2 },
      { a: 'G', b: 'H', cost: 2 },
      { a: 'H', b: 'I', cost: 2 },
    ],
    pets: [
      { id: 'dog', color: '#f59e0b', label: 'Pup', pickupNode: 'A', homeNode: 'I' },
      { id: 'cat', color: '#38bdf8', label: 'Kitty', pickupNode: 'C', homeNode: 'G' },
      { id: 'bun', color: '#ec4899', label: 'Bun', pickupNode: 'G', homeNode: 'C' },
      { id: 'bird', color: '#10b981', label: 'Parrot', pickupNode: 'I', homeNode: 'A' },
      { id: 'fox', color: '#a855f7', label: 'Fox', pickupNode: 'B', homeNode: 'H' },
    ],
  },
];

function shortestPathDist(level: PetLevel): Record<string, Record<string, number>> {
  const dist: Record<string, Record<string, number>> = {};
  for (const n of level.nodes) {
    dist[n.id] = {};
    for (const m of level.nodes) {
      dist[n.id][m.id] = n.id === m.id ? 0 : Infinity;
    }
  }
  for (const e of level.edges) {
    dist[e.a][e.b] = Math.min(dist[e.a][e.b], e.cost);
    dist[e.b][e.a] = Math.min(dist[e.b][e.a], e.cost);
  }
  for (const k of level.nodes) {
    for (const i of level.nodes) {
      for (const j of level.nodes) {
        if (dist[i.id][k.id] + dist[k.id][j.id] < dist[i.id][j.id]) {
          dist[i.id][j.id] = dist[i.id][k.id] + dist[k.id][j.id];
        }
      }
    }
  }
  return dist;
}

/** Exact Dijkstra over (node, petStatesBitmask) respecting 4-pet car capacity */
function computeOptimalFuel(level: PetLevel): number {
  const dist = shortestPathDist(level);
  const n = level.pets.length;
  // state per pet: 0 = waiting at pickup, 1 = in car, 2 = delivered
  const pow3 = Array.from({ length: n + 1 }, (_, i) => Math.pow(3, i));
  const goalMask = pow3[n] - 1; // all 2s? Wait: all 2s is 2*(3^n - 1)/2 = 3^n - 1!

  const pq: Array<{ cost: number; node: string; mask: number }> = [
    { cost: 0, node: level.startNode, mask: 0 },
  ];
  const best = new Map<string, number>();
  best.set(`${level.startNode}|0`, 0);

  const getState = (mask: number, idx: number) => Math.floor(mask / pow3[idx]) % 3;
  const setState = (mask: number, idx: number, val: number) =>
    mask + (val - getState(mask, idx)) * pow3[idx];

  while (pq.length > 0) {
    pq.sort((a, b) => a.cost - b.cost);
    const cur = pq.shift()!;
    if (cur.mask === goalMask) return cur.cost;
    const key = `${cur.node}|${cur.mask}`;
    if (cur.cost > (best.get(key) ?? Infinity)) continue;

    let carried = 0;
    for (let i = 0; i < n; i++) {
      if (getState(cur.mask, i) === 1) carried++;
    }

    for (let i = 0; i < n; i++) {
      const st = getState(cur.mask, i);
      if (st === 0 && carried < 4) {
        const target = level.pets[i].pickupNode;
        const stepCost = dist[cur.node][target];
        let nextMask = setState(cur.mask, i, 1);
        // Auto-drop or pickup at target if anything else happens? Keep atomic transitions + free same-node transitions
        const nk = `${target}|${nextMask}`;
        if (cur.cost + stepCost < (best.get(nk) ?? Infinity)) {
          best.set(nk, cur.cost + stepCost);
          pq.push({ cost: cur.cost + stepCost, node: target, mask: nextMask });
        }
      } else if (st === 1) {
        const target = level.pets[i].homeNode;
        const stepCost = dist[cur.node][target];
        const nextMask = setState(cur.mask, i, 2);
        const nk = `${target}|${nextMask}`;
        if (cur.cost + stepCost < (best.get(nk) ?? Infinity)) {
          best.set(nk, cur.cost + stepCost);
          pq.push({ cost: cur.cost + stepCost, node: target, mask: nextMask });
        }
      }
    }
  }
  return 20;
}

interface Snapshot {
  carNode: string;
  fuelLeft: number;
  inCar: string[];
  delivered: string[];
}

export const PetDetective: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const startIdx = initialTier >= 6 ? 1 : 0;
  const [levelIdx, setLevelIdx] = useState(startIdx);
  const level = LEVELS[levelIdx];

  const { distMatrix, optimalFuel, maxFuel } = useMemo(() => {
    const d = shortestPathDist(level);
    const opt = computeOptimalFuel(level);
    const tierTrim = Math.floor((initialTier - 1) / 2);
    const buffer = Math.max(0, level.fuelBuffer - tierTrim);
    return { distMatrix: d, optimalFuel: opt, maxFuel: opt + buffer };
  }, [level, initialTier]);

  const [carNode, setCarNode] = useState(level.startNode);
  const [fuelLeft, setFuelLeft] = useState(maxFuel);
  const [inCar, setInCar] = useState<string[]>([]);
  const [delivered, setDelivered] = useState<string[]>([]);
  const [history, setHistory] = useState<Snapshot[]>([]);
  const [resets, setResets] = useState(0);
  const [score, setScore] = useState(0);
  const [totalSpareFuel, setTotalSpareFuel] = useState(0);
  const [feedback, setFeedback] = useState<{ text: string; kind: 'good' | 'bad' | 'info' } | null>(
    null
  );

  const resetLevelState = (lvl: PetLevel, fuel: number, countReset: boolean) => {
    setCarNode(lvl.startNode);
    setFuelLeft(fuel);
    setInCar([]);
    setDelivered([]);
    setHistory([]);
    if (countReset) setResets((r) => r + 1);
    setFeedback(null);
  };

  const applyNodeActions = (nodeId: string, curInCar: string[], curDelivered: string[]) => {
    let nextCar = [...curInCar];
    const nextDeliv = [...curDelivered];
    let actionMsg = '';

    // Drop off any matching pets whose home is here
    for (const p of level.pets) {
      if (p.homeNode === nodeId && nextCar.includes(p.id)) {
        nextCar = nextCar.filter((id) => id !== p.id);
        nextDeliv.push(p.id);
        actionMsg += `Dropped off ${p.label}! `;
      }
    }

    // Pick up any waiting pets at this node if car has space (<4)
    for (const p of level.pets) {
      if (
        p.pickupNode === nodeId &&
        !nextCar.includes(p.id) &&
        !nextDeliv.includes(p.id)
      ) {
        if (nextCar.length < 4) {
          nextCar.push(p.id);
          actionMsg += `Picked up ${p.label}! `;
        } else {
          actionMsg += `Car full (max 4 pets)! `;
        }
      }
    }

    return { nextCar, nextDeliv, actionMsg: actionMsg.trim() };
  };

  const handleNodeClick = (targetNodeId: string) => {
    if (targetNodeId === carNode) return;
    const cost = distMatrix[carNode][targetNodeId];
    if (cost > fuelLeft) {
      sound.wrong();
      setFeedback({
        text: `Not enough fuel (${cost} needed, ${fuelLeft} left). Undo or Reset!`,
        kind: 'bad',
      });
      return;
    }

    // Check if clicking a home without having that pet (still allow driving there if they want, or warn gently if no pickup/dropoff)
    setHistory((h) => [...h, { carNode, fuelLeft, inCar, delivered }]);

    const newFuel = fuelLeft - cost;
    const { nextCar, nextDeliv, actionMsg } = applyNodeActions(targetNodeId, inCar, delivered);

    setCarNode(targetNodeId);
    setFuelLeft(newFuel);
    setInCar(nextCar);
    setDelivered(nextDeliv);

    if (actionMsg) sound.correct();
    else sound.click();

    if (nextDeliv.length === level.pets.length) {
      const lvlPts = 180 + levelIdx * 40 + newFuel * 20;
      const nextScore = score + lvlPts;
      const nextSpare = totalSpareFuel + newFuel;
      setScore(nextScore);
      setTotalSpareFuel(nextSpare);

      if (levelIdx + 1 >= LEVELS.length) {
        const acc = Math.max(0.4, 1 - resets * 0.1);
        onFinish({
          score: nextScore,
          accuracy: acc,
          levelReached: LEVELS.length,
          mistakes: resets,
          summary: `Rescued all lost pets across ${LEVELS.length} neighborhoods with ${nextSpare} spare fuel!`,
          metrics: [
            { label: 'Neighborhoods', value: `${LEVELS.length}/${LEVELS.length}` },
            { label: 'Spare Fuel Saved', value: `${nextSpare}` },
            { label: 'Map Resets', value: `${resets}` },
          ],
        });
      } else {
        setFeedback({
          text: `Neighborhood cleared! (+${lvlPts} pts, ${newFuel} spare fuel)`,
          kind: 'good',
        });
        window.setTimeout(() => {
          const nextIdx = levelIdx + 1;
          const nextLvl = LEVELS[nextIdx];
          const nextOpt = computeOptimalFuel(nextLvl);
          const nextBuffer = Math.max(0, nextLvl.fuelBuffer - Math.floor((initialTier - 1) / 2));
          setLevelIdx(nextIdx);
          resetLevelState(nextLvl, nextOpt + nextBuffer, false);
        }, 750);
      }
    } else {
      setFeedback(actionMsg ? { text: actionMsg, kind: 'info' } : null);
    }
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    sound.click();
    const last = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setCarNode(last.carNode);
    setFuelLeft(last.fuelLeft);
    setInCar(last.inCar);
    setDelivered(last.delivered);
    setFeedback(null);
  };

  const fuelPct = Math.max(0, Math.min(100, (fuelLeft / maxFuel) * 100));

  return (
    <div>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Map</span>
          <span className="hud-val">
            {levelIdx + 1} / {LEVELS.length}
          </span>
        </div>
        <div className="hud-item" style={{ minWidth: 150 }}>
          <span className="hud-label">
            <Fuel size={11} style={{ verticalAlign: 'middle' }} /> Fuel ({fuelLeft}/{maxFuel} • opt{' '}
            {maxFuel - optimalFuel} spare)
          </span>
          <div className="cat-bar-track" style={{ height: 8, marginTop: 4 }}>
            <div
              className="cat-bar-fill"
              style={{
                width: `${fuelPct}%`,
                background: fuelLeft <= 2 ? '#ef4444' : '#10b981',
              }}
            />
          </div>
        </div>
        <div className="hud-item">
          <span className="hud-label">In Car ({inCar.length}/4)</span>
          <span className="hud-val">
            {inCar.length === 0
              ? 'Empty'
              : inCar.map((id) => <Sprite key={id} name={'dispatch/' + id} size={27} alt={id} />)}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-val" style={{ color: '#a855f7' }}>
            {score}
          </span>
        </div>
      </div>

      <div className="game-stage" style={{ gap: 14 }}>
        <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
          <strong style={{ color: 'var(--text)' }}>{level.title}</strong> — Click any intersection to
          drive shortest road path. Deliver pets to matching colored homes!
        </div>

        <svg
          viewBox="0 0 100 100"
          style={{
            width: '100%',
            maxWidth: 424,
            height: 'auto',
            aspectRatio: '1',
            background: '#091124',
            borderRadius: 6,
            border: '1px solid var(--border)',
          }}
        >
          {/* Roads with fuel dots */}
          {level.edges.map((e, idx) => {
            const n1 = level.nodes.find((n) => n.id === e.a)!;
            const n2 = level.nodes.find((n) => n.id === e.b)!;
            const dots = Array.from({ length: e.cost }, (_, k) => {
              const t = (k + 1) / (e.cost + 1);
              return { x: n1.x + (n2.x - n1.x) * t, y: n1.y + (n2.y - n1.y) * t };
            });
            return (
              <g key={idx}>
                <line
                  x1={n1.x}
                  y1={n1.y}
                  x2={n2.x}
                  y2={n2.y}
                  stroke="#334155"
                  strokeWidth={3.2}
                  strokeLinecap="round"
                />
                {dots.map((d, di) => (
                  <circle key={di} cx={d.x} cy={d.y} r={1.1} fill="#94a3b8" />
                ))}
              </g>
            );
          })}

          {/* Intersections, Waiting Pets & Homes */}
          {level.nodes.map((node) => {
            const isCar = node.id === carNode;
            const waitingPet = level.pets.find(
              (p) =>
                p.pickupNode === node.id && !inCar.includes(p.id) && !delivered.includes(p.id)
            );
            const homePet = level.pets.find((p) => p.homeNode === node.id);
            const homeDelivered = homePet && delivered.includes(homePet.id);
            const driveCost = distMatrix[carNode][node.id];

            return (
              <g
                key={node.id}
                role="button"
                tabIndex={0}
                aria-label={`Intersection ${node.id}${isCar ? ', current position' : ', fuel cost ' + driveCost}${waitingPet ? ', pick up ' + waitingPet.label : ''}${homePet ? ', home for ' + homePet.label : ''}`}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    handleNodeClick(node.id);
                  }
                }}
                onClick={() => handleNodeClick(node.id)}
                style={{ cursor: isCar ? 'default' : 'pointer' }}
              >
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={isCar ? 6.5 : 5.4}
                  fill={
                    isCar
                      ? '#6366f1'
                      : homePet
                      ? homePet.color
                      : '#1e293b'
                  }
                  fillOpacity={homePet && !isCar ? 0.28 : 1}
                  stroke={
                    isCar
                      ? '#c7d2fe'
                      : homePet
                      ? homePet.color
                      : '#64748b'
                  }
                  strokeWidth={isCar ? 1.4 : 1}
                />

                {waitingPet && (
                  <image href={`/art/dispatch/${waitingPet.id}.webp`}
                    x={node.x - 6} y={node.y - 16} width={12} height={12} />
                )}

                {homePet && (
                  <g transform={`translate(${node.x},${node.y + 10})`}>
                    <image href={`/art/homes/${homePet.id}.webp`}
                      x={-9} y={-6} width={12} height={12} />
                    {homeDelivered ? (
                      <text x={3} y={2} fill="#4ade80" fontSize="6">✓</text>
                    ) : (
                      <image href={`/art/dispatch/${homePet.id}.webp`}
                        x={2} y={-3} width={7} height={7} />
                    )}
                  </g>
                )}

                {isCar && <image href="/art/dispatch/car.webp"
                  x={node.x - 7} y={node.y - 7} width={14} height={14} />}
                <text
                  x={node.x}
                  y={node.y + 1.4}
                  textAnchor="middle"
                  fontSize="3.8"
                  fontWeight={800}
                  fill="#f8fafc"
                  style={{ pointerEvents: 'none' }}
                >
                  {isCar ? '' : driveCost > 0 && driveCost < Infinity ? `-${driveCost}` : node.id}
                </text>
              </g>
            );
          })}
        </svg>

        {feedback && <div className={`feedback-banner feedback-${feedback.kind}`}>{feedback.text}</div>}

        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-secondary btn-sm" onClick={handleUndo} disabled={history.length === 0}>
            <Undo2 size={15} /> Undo Move
          </button>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => {
              sound.click();
              resetLevelState(level, maxFuel, true);
            }}
          >
            <RotateCcw size={15} /> Reset Map
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <Car size={15} /> Rescued: {delivered.length}/{level.pets.length}
          </div>
        </div>
      </div>
    </div>
  );
};
