import type { Random } from '../../play/engine';
import type { Landmark } from './KingdomArt';

export type Direction = 'right' | 'down' | 'left' | 'up';
export type Turn = 0 | 90 | -90 | 180;
export type Move = { direction: Direction; turn: Turn };
export type Estate = { kind: 'bridge' | 'palace'; origin: number; width: number; height: number };
export type Terrace = (Landmark | Estate | null)[];
export type Kingdom = Move & {
  size: number;
  glass: Terrace;
  town: Terrace;
  landed: Terrace;
};

// The vector points from the glass across the hinge to the town.
export const directions = {
  right: { dx: 1, dy: 0, town: 'right' },
  down: { dx: 0, dy: 1, town: 'bottom' },
  left: { dx: -1, dy: 0, town: 'left' },
  up: { dx: 0, dy: -1, town: 'top' },
} as const;

const moves: Move[] = [
  { direction: 'right', turn: 0 },
  { direction: 'down', turn: 0 },
  { direction: 'left', turn: 90 },
  { direction: 'up', turn: -90 },
  { direction: 'right', turn: 180 },
  { direction: 'down', turn: 90 },
  { direction: 'left', turn: -90 },
  { direction: 'up', turn: 180 },
];

export function landingIndex(index: number, size: number, { direction, turn }: Move) {
  const end = size - 1;
  let x = index % size;
  let y = Math.floor(index / size);
  // In screen coordinates y increases downward. Turn about the glass center first.
  if (turn === 90) [x, y] = [end - y, x];
  if (turn === -90) [x, y] = [y, end - x];
  if (turn === 180) [x, y] = [end - x, end - y];

  if (directions[direction].dx) x = end - x;
  else y = end - y;
  return y * size + x;
}

// Large buildings share one footprint across their occupied tiles. Always lay
// out the square first: on either board size an outside row/column stays free.
function footprint(kind: Estate['kind'], tiles: number[], size: number): Estate {
  const origin = Math.min(...tiles);
  const width = tiles.includes(origin + 1) ? 2 : 1;
  return { kind, origin, width, height: tiles.length / width };
}

export function generateKingdom(level: number, shuffle: Random['shuffle'], tier: number): Kingdom {
  const pattern = moves[(level - 1) % moves.length];
  // A long run can introduce larger boards, but only earned tiers unlock turns.
  const move: Move = {
    direction: pattern.direction,
    turn: tier < 5 ? 0 : tier < 7 && pattern.turn === 180 ? 90 : pattern.turn,
  };
  const size = level < 5 ? 3 : 4;
  const total = size * size;
  const town: Terrace = Array(total).fill(null);
  const glass: Terrace = Array(total).fill(null);
  const landed: Terrace = Array(total).fill(null);
  const sites = Array.from({ length: total }, (_, i) => i);
  const destination = sites.map((i) => landingIndex(i, size, move));
  const available = (i: number) => !town[i] && !landed[i];

  // Reserve every tile together. A turn can swap the bridge's width and
  // height, so the glass and the completed town need separate footprints.
  function placeEstate(kind: Estate['kind'], moving: boolean, width: number, height: number) {
    for (const origin of shuffle(sites)) {
      if ((origin % size) + width > size || Math.floor(origin / size) + height > size) continue;
      const cells = Array.from(
        { length: width * height },
        (_, i) => origin + Math.floor(i / width) * size + (i % width),
      );
      const targets = moving ? cells.map((i) => destination[i]) : cells;
      if (!targets.every(available)) continue;

      const foundation = footprint(kind, cells, size);
      const arrival = footprint(kind, targets, size);
      cells.forEach((cell, i) => {
        if (moving) {
          glass[cell] = foundation;
          landed[targets[i]] = arrival;
        } else {
          town[cell] = foundation;
        }
      });
      return;
    }
  }

  const movingPalace = size === 4 && level % 2 === 1;
  if (level >= 2) placeEstate('palace', movingPalace, 2, 2);
  const vertical = level % 2 === 0;
  placeEstate('bridge', !movingPalace, vertical ? 1 : 2, vertical ? 2 : 1);

  // Keep the same number of blocked tiles, regardless of building sizes.
  const landmarks = shuffle<Landmark>(['tower', 'grove', 'gate', 'spire', 'observatory']);
  const spaces = level < 3 || level === 5 || level === 6 ? 2 : 1;
  // At the highest tiers more apparent openings are blocked by the moving
  // sheet. The number of genuinely safe tiles stays the same.
  let townRemaining = Math.ceil(total / 2) - town.filter(Boolean).length - Math.max(0, tier - 6);
  const open = shuffle(sites.filter((i) => available(destination[i])));
  open.slice(spaces).forEach((site, i) => {
    const piece = landmarks[i % landmarks.length];
    if (townRemaining > 0) {
      town[destination[site]] = piece;
      townRemaining--;
    } else {
      glass[site] = landed[destination[site]] = piece;
    }
  });
  return { ...move, size, town, glass, landed };
}
