import { Sprite } from '../../components/Sprite';
import React, { useEffect, useMemo, useState } from 'react';
import { Anchor, Compass, RotateCcw, Undo2 } from 'lucide-react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';

type Pos = [number, number];

interface EnemyShip {
  id: string;
  color: '#ef4444' | '#eab308' | '#ec4899';
  loop: Pos[];
}

const sails = { '#ef4444': 'red', '#eab308': 'yellow', '#ec4899': 'pink' };

interface PirateLevel {
  title: string;
  size: number;
  start: Pos;
  treasure: Pos;
  rocks: Pos[];
  enemies: EnemyShip[];
}

const LEVELS: PirateLevel[] = [
  {
    title: 'Calm Cove',
    size: 5,
    start: [4, 0],
    treasure: [0, 4],
    rocks: [
      [2, 2],
      [1, 3],
    ],
    enemies: [
      {
        id: 'E1',
        color: '#ef4444',
        loop: [
          [1, 1],
          [1, 2],
          [2, 1],
          [3, 1],
          [3, 2],
          [2, 1],
        ],
      },
    ],
  },
  {
    title: 'Twin Patrols',
    size: 6,
    start: [5, 0],
    treasure: [0, 5],
    rocks: [
      [2, 2],
      [3, 3],
      [1, 4],
    ],
    enemies: [
      {
        id: 'E1',
        color: '#ef4444',
        loop: [
          [4, 2],
          [3, 2],
          [3, 1],
          [4, 1],
        ],
      },
      {
        id: 'E2',
        color: '#eab308',
        loop: [
          [1, 2],
          [1, 3],
          [2, 3],
          [2, 4],
          [1, 3],
          [1, 2],
        ],
      },
    ],
  },
  {
    title: 'Crosswind Strait',
    size: 6,
    start: [5, 2],
    treasure: [0, 3],
    rocks: [
      [3, 1],
      [2, 4],
      [4, 4],
    ],
    enemies: [
      {
        id: 'E1',
        color: '#ef4444',
        loop: [
          [3, 2],
          [3, 3],
          [2, 3],
          [2, 2],
        ],
      },
      {
        id: 'E2',
        color: '#ec4899',
        loop: [
          [1, 1],
          [1, 2],
          [1, 3],
          [1, 4],
          [1, 3],
          [1, 2],
        ],
      },
    ],
  },
  {
    title: 'Skull Archipelago',
    size: 7,
    start: [6, 0],
    treasure: [0, 6],
    rocks: [
      [4, 2],
      [2, 3],
      [3, 5],
      [1, 4],
    ],
    enemies: [
      {
        id: 'E1',
        color: '#ef4444',
        loop: [
          [5, 1],
          [5, 2],
          [5, 3],
          [4, 3],
          [3, 3],
          [4, 3],
          [5, 3],
          [5, 2],
        ],
      },
      {
        id: 'E2',
        color: '#eab308',
        loop: [
          [2, 1],
          [2, 2],
          [1, 2],
          [1, 1],
        ],
      },
      {
        id: 'E3',
        color: '#ec4899',
        loop: [
          [1, 5],
          [2, 5],
          [2, 6],
          [1, 6],
        ],
      },
    ],
  },
];

function enemyAt(enemy: EnemyShip, turn: number): Pos {
  return enemy.loop[turn % enemy.loop.length];
}

function samePos(a: Pos, b: Pos): boolean {
  return a[0] === b[0] && a[1] === b[1];
}

function findOptimalSteps(level: PirateLevel): number {
  const period = level.enemies.reduce((acc, e) => acc * e.loop.length, 1);
  const maxPeriod = Math.min(48, Math.max(12, period));
  const rockSet = new Set(level.rocks.map(([r, c]) => `${r},${c}`));
  const queue: Array<{ r: number; c: number; t: number }> = [
    { r: level.start[0], c: level.start[1], t: 0 },
  ];
  const seen = new Set<string>([`${level.start[0]},${level.start[1]},0`]);

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur.r === level.treasure[0] && cur.c === level.treasure[1]) return cur.t;
    if (cur.t >= 35) continue;

    const dirs: Pos[] = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ];
    for (const [dr, dc] of dirs) {
      const nr = cur.r + dr;
      const nc = cur.c + dc;
      const nt = cur.t + 1;
      if (nr < 0 || nr >= level.size || nc < 0 || nc >= level.size) continue;
      if (rockSet.has(`${nr},${nc}`)) continue;

      let collides = false;
      for (const e of level.enemies) {
        const eNow = enemyAt(e, nt);
        const ePrev = enemyAt(e, cur.t);
        if (samePos([nr, nc], eNow)) collides = true;
        if (samePos([nr, nc], ePrev) && samePos([cur.r, cur.c], eNow)) collides = true;
      }
      if (collides) continue;

      const key = `${nr},${nc},${nt % maxPeriod}`;
      if (!seen.has(key)) {
        seen.add(key);
        queue.push({ r: nr, c: nc, t: nt });
      }
    }
  }
  return level.size * 2;
}

export const PiratePassage: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const startIdx = initialTier >= 6 ? 2 : initialTier >= 3 ? 1 : 0;
  const [levelIdx, setLevelIdx] = useState(startIdx);
  const level = LEVELS[levelIdx];
  const optimalSteps = useMemo(() => findOptimalSteps(level), [level]);

  const [path, setPath] = useState<Pos[]>([level.start]);
  const [sailingTurn, setSailingTurn] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [collisions, setCollisions] = useState(0);
  const [feedback, setFeedback] = useState<{ text: string; kind: 'good' | 'bad' | 'info' } | null>(
    null
  );

  const reachedTreasure = samePos(path[path.length - 1], level.treasure);

  const handleTileClick = (r: number, c: number) => {
    if (sailingTurn !== null) return;
    if (level.rocks.some(([rr, cc]) => rr === r && cc === c)) return;

    const last = path[path.length - 1];
    if (path.length >= 2 && samePos(path[path.length - 2], [r, c])) {
      sound.click();
      setPath((p) => p.slice(0, -1));
      setFeedback(null);
      return;
    }

    const manhattan = Math.abs(last[0] - r) + Math.abs(last[1] - c);
    if (manhattan !== 1) return;

    sound.click();
    setPath((p) => [...p, [r, c]]);
    setFeedback(null);
  };

  useEffect(() => {
    if (sailingTurn === null) return;

    const id = window.setTimeout(() => {
      if (sailingTurn > 0) {
        const pCur = path[sailingTurn];
        const pPrev = path[sailingTurn - 1];
        for (const e of level.enemies) {
          const eCur = enemyAt(e, sailingTurn);
          const ePrev = enemyAt(e, sailingTurn - 1);
          if (samePos(pCur, eCur) || (samePos(pCur, ePrev) && samePos(pPrev, eCur))) {
            sound.wrong();
            setCollisions((c) => c + 1);
            setSailingTurn(null);
            setFeedback({
              text: `Shipwreck on Turn ${sailingTurn}! Adjust your course around patrolling pirates.`,
              kind: 'bad',
            });
            return;
          }
        }
      }

      if (sailingTurn >= path.length - 1) {
        sound.correct();
        const playerSteps = path.length - 1;
        const efficiency = Math.min(1, optimalSteps / Math.max(1, playerSteps));
        const lvlPts = Math.round(180 + levelIdx * 45 + efficiency * 80);
        const nextScore = score + lvlPts;
        setScore(nextScore);
        setSailingTurn(null);

        if (levelIdx + 1 >= LEVELS.length) {
          const acc = Math.max(0.35, 1 - collisions * 0.14);
          onFinish({
            score: nextScore,
            accuracy: acc,
            levelReached: LEVELS.length,
            mistakes: collisions,
            summary: `Navigated all ${LEVELS.length} pirate waters safely to the treasure!`,
            metrics: [
              { label: 'Voyages Cleared', value: `${LEVELS.length}/${LEVELS.length}` },
              { label: 'Collisions', value: `${collisions}` },
            ],
          });
        } else {
          setFeedback({
            text: `Treasure reached in ${playerSteps} turns! (+${lvlPts} pts)`,
            kind: 'good',
          });
          window.setTimeout(() => {
            const nextIdx = levelIdx + 1;
            setLevelIdx(nextIdx);
            setPath([LEVELS[nextIdx].start]);
            setFeedback(null);
          }, 750);
        }
        return;
      }

      setSailingTurn((t) => (t !== null ? t + 1 : null));
    }, 320);

    return () => window.clearTimeout(id);
  }, [sailingTurn, path, level, levelIdx, optimalSteps, score, collisions, onFinish]);

  const activeTurn = sailingTurn ?? 0;
  const cellPx = 52;
  const gapPx = 4;
  const stepPx = cellPx + gapPx;
  const boardPx = level.size * cellPx + (level.size - 1) * gapPx;

  const cellCenter = (r: number, c: number) => ({
    x: c * stepPx + cellPx / 2,
    y: r * stepPx + cellPx / 2,
  });

  return (
    <div>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Voyage</span>
          <span className="hud-val">
            {levelIdx + 1} / {LEVELS.length}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Plotted Turns</span>
          <span className="hud-val">
            {path.length - 1}{' '}
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              (opt {optimalSteps})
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
        <div className="cue">{level.title} · Chart a safe course to the red X.</div>

        {/* Sea Grid + Continuous SVG Patrol Paths Overlay */}
        <div
          style={{
            position: 'relative',
            padding: 8,
            width: '100%',
            maxWidth: Math.min(boardPx * 1.35 + 20, 480),
            boxShadow: '0 7px #23617b, 0 13px #304c71, 0 18px 18px #2b355d45',
            background: 'linear-gradient(135deg,#48c0c2,#3289ae)',
            borderRadius: 16,
            border: '2px solid rgba(56,189,248,0.28)',
          }}
        >
          <div style={{ position: 'relative', width: '100%', aspectRatio: '1' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${level.size}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${level.size}, minmax(0, 1fr))`,
                height: '100%',
                gap: `${(gapPx / boardPx) * 100}%`,
              }}
            >
              {Array.from({ length: level.size }).map((_, r) =>
                Array.from({ length: level.size }).map((__, c) => {
                  const isRock = level.rocks.some(([rr, cc]) => rr === r && cc === c);
                  const isTreasure = samePos(level.treasure, [r, c]);
                  const stepNum = path.findIndex((p) => samePos(p, [r, c]));
                  const isAdjacentToEnd =
                    Math.abs(path[path.length - 1][0] - r) +
                      Math.abs(path[path.length - 1][1] - c) ===
                    1;

                  return (
                    <button
                      key={`${r},${c}`}
                      onClick={() => handleTileClick(r, c)}
                      aria-label={`Row ${r + 1}, column ${c + 1}${isRock ? ', rocks' : isTreasure ? ', treasure' : ''}`}
                      disabled={isRock || sailingTurn !== null}
                      style={{
                        opacity: 1,
                        padding: 0,
                        borderRadius: 4,
                        background: isRock
                          ? '#23819a66'
                          : stepNum > 0
                          ? '#78ddd4'
                          : isAdjacentToEnd && !reachedTreasure
                          ? '#85efe47a'
                          : '#0e6d8b30',
                        border: isTreasure
                          ? '2px solid #facc15'
                          : stepNum >= 0
                          ? '1px solid rgba(56,189,248,0.55)'
                          : '1px solid #c9fff536',
                        display: 'grid',
                        placeItems: 'center',
                        fontSize: '1.15rem',
                      }}
                    >
                      {isRock || isTreasure ? (
                        <Sprite name={isRock ? 'voyage/rocks' : 'voyage/island'} size="90%" alt={isRock ? 'Rocks' : 'Treasure'} />
                      ) : null}
                    </button>
                  );
                })
              )}
            </div>

            {/* Continuous Patrol Paths + Player Course + Ships SVG Layer */}
            <svg
              width="100%"
              height="100%"
              viewBox={`0 0 ${boardPx} ${boardPx}`}
              style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
            >
              <defs>
                {level.enemies.map((e) => (
                  <marker
                    key={`arr-${e.id}`}
                    id={`arr-${e.id}`}
                    viewBox="0 0 10 10"
                    refX="6"
                    refY="5"
                    markerWidth="5"
                    markerHeight="5"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 8 5 L 0 9 z" fill={e.color} />
                  </marker>
                ))}
              </defs>

              {/* Enemy Patrol Lines */}
              {level.enemies.map((e, eIdx) => {
                const offset = (eIdx - (level.enemies.length - 1) / 2) * 3.5;
                const pts = [...e.loop, e.loop[0]].map(([r, c]) => {
                  const pt = cellCenter(r, c);
                  return { x: pt.x + offset, y: pt.y + offset };
                });

                const ptsStr = pts.map((p) => `${p.x},${p.y}`).join(' ');
                const firstSegMid = {
                  x: (pts[0].x + pts[1].x) / 2,
                  y: (pts[0].y + pts[1].y) / 2,
                };

                return (
                  <g key={e.id}>
                    <polyline
                      points={ptsStr}
                      fill="none"
                      stroke={e.color}
                      strokeWidth={3}
                      strokeOpacity={0.78}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {/* Direction Arrow on first segment */}
                    <line
                      x1={pts[0].x}
                      y1={pts[0].y}
                      x2={firstSegMid.x}
                      y2={firstSegMid.y}
                      stroke={e.color}
                      strokeWidth={3}
                      markerEnd={`url(#arr-${e.id})`}
                    />
                    {/* Waypoint beads */}
                    {e.loop.map(([wr, wc], wi) => {
                      const wp = cellCenter(wr, wc);
                      return (
                        <circle
                          key={wi}
                          cx={wp.x + offset}
                          cy={wp.y + offset}
                          r={3.2}
                          fill={e.color}
                        />
                      );
                    })}
                  </g>
                );
              })}

              {/* Player Plotted Course */}
              {path.length >= 2 && (
                <polyline
                  points={path
                    .map(([r, c]) => {
                      const pt = cellCenter(r, c);
                      return `${pt.x},${pt.y}`;
                    })
                    .join(' ')}
                  fill="none"
                  stroke="#fff8da"
                  strokeWidth={3.5}
                  strokeDasharray="6 4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Enemy Pirate Ships */}
              {level.enemies.map((e) => {
                const [er, ec] = enemyAt(e, activeTurn);
                const pt = cellCenter(er, ec);
                return (
                  <g key={`ship-${e.id}`} style={{ transform: `translate(${pt.x}px,${pt.y}px)`, transition:'transform .29s linear' }}>
                    <image href={`/mini/voyage/${sails[e.color]}.webp`} x={-23} y={-23} width={46} height={46} />
                  </g>
                );
              })}

              {/* Player Ship */}
              {(() => {
                const [pr, pc] = sailingTurn !== null ? path[sailingTurn] : path[0];
                const pt = cellCenter(pr, pc);
                return (
                  <g style={{ transform: `translate(${pt.x}px,${pt.y}px)`, transition: sailingTurn === null ? 'none' : 'transform .29s linear' }}>
                    <image href="/mini/voyage/sloop.webp" x={-24} y={-24} width={48} height={48} />
                  </g>
                );
              })()}
            </svg>
          </div>
        </div>

        {feedback && <div className={`feedback-banner feedback-${feedback.kind}`}>{feedback.text}</div>}

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            className="btn btn-secondary btn-sm"
            disabled={path.length <= 1 || sailingTurn !== null}
            onClick={() => {
              sound.click();
              setPath((p) => p.slice(0, -1));
            }}
          >
            <Undo2 size={15} /> Undo
          </button>
          <button
            className="btn btn-secondary btn-sm"
            disabled={path.length <= 1 || sailingTurn !== null}
            onClick={() => {
              sound.click();
              setPath([level.start]);
              setFeedback(null);
            }}
          >
            <RotateCcw size={15} /> Clear
          </button>
          <button
            className="btn btn-primary"
            disabled={!reachedTreasure || sailingTurn !== null}
            onClick={() => {
              sound.click();
              setFeedback(null);
              setSailingTurn(0);
            }}
          >
            <Compass size={16} /> Set sail
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', color: '#fff', background: '#1e3456c9', borderRadius: 10, padding: 8 }}>
            <Anchor size={14} /> {reachedTreasure ? 'Ready to sail' : 'Plot path to the red X'}
          </div>
        </div>
      </div>
    </div>
  );
};
