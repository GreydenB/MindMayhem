import { choice, range, type Random, type Rules } from '../engine.js';

export const places = ['Briarwick', 'Shellhaven', 'Frostbell', 'Highmeadow'];
export const questions = 8;
export const descent = 1550;
export const reveal = descent + 1250;
export type Site = { x: number; z: number };
export type Plot = Site & {
  kind: 'mill' | 'clock' | 'cottage' | 'beacon' | 'chapel';
  roof: number;
  yaw: number;
};
export type District = 'square' | 'alley' | 'outskirts';
export type Observer = Site & { yaw: number; plot: number; district: District };
export type Village = {
  theme: number;
  stage: number;
  river: number;
  bearing: number;
  plots: Plot[];
  people: Observer[];
  answer: number;
  artSeed: string;
};

// Seven blocks across, four deep. Streets and cameras share these dimensions.
export const block = 6.4;
export const cityWidth = 23.5, cityDepth = 14.8;
const districts: District[] = ['square', 'alley', 'outskirts'];
type Stop = Site & { district: District };

function sightlines(plots: Plot[], stops: Stop[], rng: Random, level: number) {
  const views: Observer[] = [];
  for (const stop of stops) {
    const { x, z } = stop;
    if (plots.some((p) => Math.hypot(p.x - x, p.z - z) < 2.85)) continue;
    for (const [plot, p] of plots.entries()) {
      const dx = p.x - x, dz = p.z - z;
      const distance = Math.hypot(dx, dz);
      if (distance < 4.1 || distance > 16) continue;
      // Keep the focal building visible past the fountain and nearby roofs.
      function blocks(a: number, b: number, radius: number) {
        const along = (a - x) * dx + (b - z) * dz;
        return along > 0 && along < distance * distance &&
          Math.abs(dx * (b - z) - dz * (a - x)) < radius * distance;
      }
      if (blocks(0, 0, 1.7) || plots.some((q) => q !== p && blocks(q.x, q.z, 2.65))) continue;
      // A continuous bearing, increasingly off-centre as the tier rises.
      const yaw = Math.atan2(dx, -dz) + (rng.int(201) - 100) * (0.0007 + level * 0.00013);
      views.push({ ...stop, plot, yaw });
    }
  }
  return rng.shuffle(views);
}

export function village(rng: Random, level: number, theme: number, district = rng.pick(districts)): Village {
  const stage = level <= 2 ? 0 : level <= 5 ? 1 : level <= 8 ? 2 : 3;
  const jitter = (radius: number) => (rng.int(201) - 100) * radius / 100;
  const river = 1.5 * block * rng.pick([-1, 1]);
  const lots: Site[] = [];
  for (let col = -3; col <= 3; col++) {
    for (const row of [-1.5, -0.5, 0.5, 1.5]) {
      if (col === 0 && Math.abs(row) === 0.5) continue;
      lots.push({ x: col * block + jitter(0.18), z: row * block + jitter(0.18) });
    }
  }
  // Vacant lots become parks. Higher tiers fill in the blocks and repeat more colors.
  const roofs = rng.shuffle(range(6));
  const plots: Plot[] = rng.shuffle(lots).slice(0, 20 + 2 * stage).map(({ x, z }, i) => ({
    x, z,
    kind: i === 0 ? (theme === 1 ? 'beacon' : 'mill') : i === 1 ? 'clock' : i === 2 ? 'chapel' : 'cottage',
    roof: roofs[i % (6 - stage)],
    yaw: (Math.abs(z) > block || rng.chance(0.6)
      ? z > 0 ? Math.PI : 0
      : x > 0 ? -Math.PI / 2 : Math.PI / 2) + jitter(0.09),
  }));

  const stops: Stop[] = [];
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6 + jitter(0.2);
    stops.push({ x: Math.cos(a) * 3.3, z: Math.sin(a) * 3.3, district: 'square' });
  }
  for (const side of [-1, 1]) {
    for (const k of [-1, 0, 1]) {
      stops.push({ x: side * 22.4, z: k * block + jitter(0.8), district: 'outskirts' });
      for (const col of [1, 2, 3]) {
        stops.push({ x: side * col * block + jitter(0.7), z: k * block, district: 'alley' });
      }
    }
    for (const col of [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5]) {
      const x = col * block;
      if (x === river) continue;
      stops.push({ x, z: side * 13.4 + jitter(0.32), district: 'outskirts' });
      stops.push({ x, z: side * 1.5 * block + jitter(0.5), district: 'alley' });
    }
  }
  const views = sightlines(plots, stops, rng, level);
  const subject = views.find((v) => v.district === district)!;
  const people = [subject];
  const landmark = (p: Observer) => {
    const lot = plots[p.plot];
    return lot.kind === 'cottage' ? lot.roof : lot.kind;
  };
  // At higher tiers, prefer plausible nearby views from the same neighborhood.
  // Players have to compare the foreground, left/right order and the horizon.
  const priority = (v: Observer) =>
    Number(v.district === district) * stage +
    Number(landmark(v) === landmark(subject)) * Math.max(0, stage - 1) +
    (stage >= 2 ? Math.cos(v.yaw - subject.yaw) : 0) -
    (stage === 3 ? Math.hypot(v.x - subject.x, v.z - subject.z) / 10 : 0);
  if (stage) views.sort((a, b) => priority(b) - priority(a));
  for (const view of views) {
    if (people.some((v) => v.plot === view.plot ||
      (stage < 2 && landmark(v) === landmark(view)) ||
      Math.hypot(v.x - view.x, v.z - view.z) < 1.5 ||
      Math.cos(v.yaw - view.yaw) > [0.80, 0.90, 0.935, 0.955][stage])) continue;
    people.push(view);
    if (people.length === 4) break;
  }
  const choices = rng.shuffle(people);
  const bearing = rng.pick([0, Math.PI]) + jitter(level * 0.036);
  return {
    theme, stage, river, plots, people: choices, answer: choices.indexOf(subject),
    artSeed: String(rng.int(0x100000000)), bearing,
  };
}

type Question = { town: Village; picked: number };
export const rules: Rules<Question> = {
  chime: 620,
  decisions: questions,
  dailyRounds: questions,
  init(r) {
    const tour = r.rng('tour', 0).shuffle(range(places.length));
    const route = r.rng('districts', Math.floor(r.round / 3)).shuffle(districts);
    return { town: village(r.rng(), r.level, tour[r.round % tour.length], route[r.round % 3]), picked: -1 };
  },
  act(r, input) {
    const picked = choice(input, 4);
    if (picked < 0 || r.state.picked !== -1) return;
    r.state.picked = picked;
    // No time pressure at first. Even at tier ten a correct answer
    // always earns at least 100 of the possible 125 points.
    const share = r.untimed ? 0 : Math.max(0, r.level - 2) / 8;
    const delay = Math.min(1, Math.max(0, (r.elapsed - 3200) / 12000));
    r.judge(picked === r.state.town.answer, 125 - 25 * share * delay);
    r.wait(reveal);
  },
  alarm(r) {
    if (r.round + 1 === questions) r.finish(r.correct + ' of ' + questions + ' views matched');
    else r.next();
  },
};
