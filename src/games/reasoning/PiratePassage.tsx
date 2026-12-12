import React, { useEffect, useMemo, useState } from 'react';
import { Anchor, Compass, RotateCcw, Undo2 } from 'lucide-react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';

type Pos = [number, number];

interface EnemyShip {
  id: string;
  color: string;
  loop: Pos[];
}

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
    // Allow clicking the previous tile to undo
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
          setFeedback({ text: `Treasure reached in ${playerSteps} turns! (+${lvlPts} pts)`, kind: 'good' });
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
          <span className="hud-val" style={{ color: '#a855f7' }}>
            {score}
          </span>
        </div>
      </div>

      <div className="game-stage" style={{ gap: 14 }}>
        <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
          <strong style={{ color: 'var(--text)' }}>{level.title}</strong> — Dashed lines show enemy
          patrol loops. Plot your route from ⛵ to ❌!
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${level.size}, 52px)`,
            gridTemplateRows: `repeat(${level.size}, 52px)`,
            gap: 4,
            padding: 10,
            background: '#08182e',
            borderRadius: 6,
            border: '2px solid rgba(56,189,248,0.28)',
          }}
        >
          {Array.from({ length: level.size }).map((_, r) =>
            Array.from({ length: level.size }).map((__, c) => {
              const isRock = level.rocks.some(([rr, cc]) => rr === r && cc === c);
              const isTreasure = samePos(level.treasure, [r, c]);
              const shipPos = sailingTurn !== null ? path[sailingTurn] : path[0];
              const isPlayerHere = samePos(shipPos, [r, c]);
              const stepNum = path.findIndex((p) => samePos(p, [r, c]));
              const isAdjacentToEnd =
                Math.abs(path[path.length - 1][0] - r) +
                  Math.abs(path[path.length - 1][1] - c) ===
                1;

              const enemyHere = level.enemies.find((e) => samePos(enemyAt(e, activeTurn), [r, c]));
              const patrolOwner = level.enemies.find((e) =>
                e.loop.some((pt) => samePos(pt, [r, c]))
              );

              return (
                <button
                  key={`${r},${c}`}
                  onClick={() => handleTileClick(r, c)}
                  disabled={isRock || sailingTurn !== null}
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 8,
                    position: 'relative',
                    background: isRock
                      ? '#334155'
                      : isPlayerHere
                      ? 'rgba(249,115,22,0.38)'
                      : stepNum > 0
                      ? 'rgba(56,189,248,0.24)'
                      : isAdjacentToEnd && !reachedTreasure
                      ? 'rgba(56,189,248,0.1)'
                      : 'rgba(15, 35, 66, 0.85)',
                    border: patrolOwner
                      ? `2px dashed ${patrolOwner.color}`
                      : isTreasure
                      ? '2px solid #facc15'
                      : stepNum >= 0
                      ? '1px solid #38bdf8'
                      : '1px solid rgba(148,163,184,0.16)',
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: '1.2rem',
                  }}
                >
                  {isRock ? (
                    '🪨'
                  ) : isPlayerHere ? (
                    '⛵'
                  ) : enemyHere ? (
                    <span title="Pirate ship">🏴‍☠️</span>
                  ) : isTreasure ? (
                    '❌'
                  ) : stepNum > 0 ? (
                    <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#7dd3fc' }}>
                      {stepNum}
                    </span>
                  ) : null}
                </button>
              );
            })
          )}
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
            <Compass size={16} /> Set Sail!
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <Anchor size={14} /> {reachedTreasure ? 'Ready to sail' : 'Plot path to ❌'}
          </div>
        </div>
      </div>
    </div>
  );
};
