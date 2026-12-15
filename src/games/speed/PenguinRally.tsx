import { Sprite } from '../../components/Sprite';
import React, { useCallback, useEffect, useState } from 'react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { shuffle } from '../../utils/gameHelpers';

type Pos = [number, number];

interface MazeData {
  size: number;
  walls: boolean[][]; // true = wall
  start: Pos;
  fish: Pos;
  rivalPath: Pos[];
}

function generateMaze(size: number): MazeData {
  // Odd dimensions work best for DFS maze carving
  const walls = Array.from({ length: size }, () => Array(size).fill(true));

  const carve = (r: number, c: number) => {
    walls[r][c] = false;
    const dirs = shuffle([
      [-2, 0],
      [2, 0],
      [0, -2],
      [0, 2],
    ]);
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr > 0 && nr < size - 1 && nc > 0 && nc < size - 1 && walls[nr][nc]) {
        walls[r + dr / 2][c + dc / 2] = false;
        carve(nr, nc);
      }
    }
  };

  carve(1, 1);
  // Open a couple extra loops for fun racing choices
  for (let i = 0; i < 3; i++) {
    const rr = 1 + Math.floor(Math.random() * (size - 2));
    const cc = 1 + Math.floor(Math.random() * (size - 2));
    walls[rr][cc] = false;
  }

  const start: Pos = [1, 1];
  const fish: Pos = [size - 2, size - 2];
  walls[start[0]][start[1]] = false;
  walls[fish[0]][fish[1]] = false;

  // Compute BFS shortest path for rival penguin
  const queue: Pos[] = [start];
  const parent = new Map<string, Pos | null>();
  parent.set(`${start[0]},${start[1]}`, null);

  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    if (r === fish[0] && c === fish[1]) break;
    for (const [dr, dc] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ]) {
      const nr = r + dr;
      const nc = c + dc;
      const k = `${nr},${nc}`;
      if (nr >= 0 && nr < size && nc >= 0 && nc < size && !walls[nr][nc] && !parent.has(k)) {
        parent.set(k, [r, c]);
        queue.push([nr, nc]);
      }
    }
  }

  const rivalPath: Pos[] = [];
  let cur: Pos | null = fish;
  while (cur) {
    rivalPath.unshift(cur);
    cur = parent.get(`${cur[0]},${cur[1]}`) ?? null;
  }

  return { size, walls, start, fish, rivalPath };
}

export const PenguinRally: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const TOTAL_RACES = 3;
  const initSize = initialTier >= 3 ? 11 : 9;
  const [race, setRace] = useState(1);
  const [maze, setMaze] = useState<MazeData>(() => generateMaze(initSize));
  const [playerPos, setPlayerPos] = useState<Pos>([1, 1]);
  const [rivalStep, setRivalStep] = useState(0);
  const [rotationStep, setRotationStep] = useState(0); // 0, 1, 2, 3 (90 deg increments)
  const [score, setScore] = useState(0);
  const [wins, setWins] = useState(0);
  const [wallBumps, setWallBumps] = useState(0);
  const [banner, setBanner] = useState<string | null>(null);
  const [raceOver, setRaceOver] = useState(false);

  const startNextRace = useCallback((nextRace: number, nextScore: number, nextWins: number) => {
    if (nextRace > TOTAL_RACES) {
      const acc = Math.max(0.4, Math.min(1, nextWins / TOTAL_RACES * 0.7 + 0.3 - wallBumps * 0.02));
      onFinish({
        score: nextScore,
        accuracy: acc,
        levelReached: TOTAL_RACES,
        mistakes: wallBumps,
        summary: `Won ${nextWins} of ${TOTAL_RACES} rotating ice-maze races!`,
        metrics: [
          { label: 'Races Won', value: `${nextWins}/${TOTAL_RACES}` },
          { label: 'Wall Bumps', value: `${wallBumps}` },
        ],
      });
      return;
    }
    const sz = nextRace === 1 && initialTier < 3 ? 9 : 11;
    const m = generateMaze(sz);
    setRace(nextRace);
    setMaze(m);
    setPlayerPos(m.start);
    setRivalStep(0);
    setRotationStep(0);
    setRaceOver(false);
    setBanner(null);
  }, [onFinish, wallBumps, initialTier]);

  // Periodically rotate the maze (faster at higher tiers)
  useEffect(() => {
    if (raceOver) return;
    const rotMs = Math.max(2500, 4800 - (initialTier - 1) * 230);
    const id = window.setInterval(() => {
      setRotationStep((s) => (s + (Math.random() < 0.7 ? 1 : 2)) % 4);
      sound.tone(660, 0.07, 'sine', 0.06);
    }, rotMs);
    return () => window.clearInterval(id);
  }, [raceOver, race, initialTier]);

  // Keep scoring and transitions outside React's replayable state updaters.
  useEffect(() => {
    if (raceOver) return;
    const intervalMs = Math.max(250, 650 - (race - 1) * 70 - (initialTier - 1) * 32);
    const id = window.setInterval(() => setRivalStep(step => step + 1), intervalMs);
    return () => window.clearInterval(id);
  }, [raceOver, race, initialTier]);

  useEffect(() => {
    if (raceOver || rivalStep < maze.rivalPath.length - 1) return;
    sound.wrong();
    setRaceOver(true);
    setScore(sc => sc + 110);
    setBanner('Rival grabbed the fish first! (+110 pts)');
  }, [raceOver, rivalStep, maze]);

  useEffect(() => {
    if (!raceOver) return;
    const id = window.setTimeout(() => startNextRace(race + 1, score, wins), 900);
    return () => window.clearTimeout(id);
  }, [raceOver, race, score, wins, startNextRace]);

  // UP always moves toward the orange marker, even after rotation.
  const moveMazeDir = useCallback(
    (dr: number, dc: number) => {
      if (raceOver) return;
      const [r, c] = playerPos;
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= maze.size || nc < 0 || nc >= maze.size || maze.walls[nr][nc]) {
        sound.wrong();
        setWallBumps((b) => b + 1);
        return;
      }
      sound.click();
      setPlayerPos([nr, nc]);

      if (nr === maze.fish[0] && nc === maze.fish[1]) {
        sound.correct();
        setRaceOver(true);
        const pts = 320 + race * 40;
        const nextScore = score + pts;
        const nextWins = wins + 1;
        setScore(nextScore);
        setWins(nextWins);
        setBanner(`You reached the fish first! (+${pts} pts)`);
      }
    },
    [raceOver, playerPos, maze, race, score, wins, startNextRace]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        moveMazeDir(-1, 0);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        moveMazeDir(1, 0);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        moveMazeDir(0, -1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        moveMazeDir(0, 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [moveMazeDir]);

  const rivalPos = maze.rivalPath[Math.min(rivalStep, maze.rivalPath.length - 1)] ?? maze.start;
  const cellPx = `max(18px, min(${maze.size <= 9 ? 38 : 32}px, (51svh - 60px) / ${maze.size}, (100vw - 126px) / ${maze.size}))`;

  return (
    <div>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Race</span>
          <span className="hud-val">
            {race} / {TOTAL_RACES}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Board Rotation</span>
          <span className="hud-val" style={{ color: '#f97316' }}>
            {rotationStep * 90}°
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-val" style={{ color: '#06b6d4' }}>
            {score}
          </span>
        </div>
      </div>

      <div className="game-stage" style={{ gap: 28 }}>
        <div className="cue">The up key always points toward the orange marker.</div>

        <div
          style={{
            position: 'relative',
            padding: 18,
            borderRadius: 6,
            background: '#4189b2',
            boxShadow:'0 0 0 5px #bdedfa,0 12px 30px #2f537677',
            border: '2px solid rgba(6,182,212,0.3)',
            transform: `rotate(${rotationStep * 90}deg)`,
            transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Orange UP reference marker on maze top edge */}
          <div
            style={{
              position: 'absolute',
              top: -14, zIndex: 3,
              left: '50%',
              transform: 'translateX(-50%)',
              background: '#f97316',
              color: '#0f172a',
              fontWeight: 900,
              fontSize: '0.78rem',
              padding: '2px 10px',
              borderRadius: 999,
              boxShadow: '0 4px 12px rgba(249,115,22,0.45)',
            }}
          >
            ▲ UP
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${maze.size}, ${cellPx})`,
              gridTemplateRows: `repeat(${maze.size}, ${cellPx})`,
              gap: 2,
            }}
          >
            {maze.walls.map((row, r) =>
              row.map((isWall, c) => {
                const isPlayer = playerPos[0] === r && playerPos[1] === c;
                const isRival = rivalPos[0] === r && rivalPos[1] === c;
                const isFish = maze.fish[0] === r && maze.fish[1] === c;

                return (
                  <div
                    key={`${r},${c}`}
                    style={{
                      position: 'relative',
                      width: cellPx,
                      height: cellPx,
                      borderRadius: 5,
                      boxShadow: isWall ? 'inset 0 -4px #97cfec, inset 0 2px #fff' : undefined,
                      background: isWall
                        ? 'linear-gradient(145deg,#efffff,#b5ebfa)'
                        : isFish
                        ? '#ffe3a5'
                        : '#2a719d',
                      border: isPlayer
                        ? '2px solid #38bdf8'
                        : isRival
                        ? '2px solid #fbbf24'
                        : 'none',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    {isPlayer && isRival ? (
                      <div className="racers">
                        <Sprite name="wildlife/penguin" alt="You" size="68%"/>
                        <Sprite name="wildlife/chick" alt="Rival" size="60%"/>
                      </div>
                    ) : (isPlayer || isRival || isFish) && (
                      <Sprite
                        name={isPlayer ? 'wildlife/penguin' : isRival ? 'wildlife/chick' : 'wildlife/fish'}
                        alt={isPlayer ? 'You' : isRival ? 'Rival' : 'Fish'}
                        size="100%"
                      />
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {banner && <div className="feedback-banner feedback-info">{banner}</div>}

        {/* Touch & Mouse D-pad */}
        <div className="dpad-grid">
          <div />
          <button className="dpad-btn" onClick={() => moveMazeDir(-1, 0)}>
            ↑
          </button>
          <div />
          <button className="dpad-btn" onClick={() => moveMazeDir(0, -1)}>
            ←
          </button>
          <button className="dpad-btn" onClick={() => moveMazeDir(1, 0)}>
            ↓
          </button>
          <button className="dpad-btn" onClick={() => moveMazeDir(0, 1)}>
            →
          </button>
        </div>
      </div>
    </div>
  );
};
